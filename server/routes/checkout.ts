import { quote, setSchema, storefrontProduct, type Selection } from "../../shared/setStudio";
import { readStudio } from "./constructor";
import { Router, Request } from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { db } from "../db";
import { orders, orderItems, products } from "../db/schema";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { validateRequest } from "../middleware/validation";
import { createSumupCheckout, getSumupCheckoutContext, verifySumupCheckout } from "../lib/sumup";
import { SumupError } from "../../shared/sumup";
import { queuePaidWorkshopOrder } from "../lib/telegramWorkshop";

export const checkoutRouter = Router();

checkoutRouter.get("/availability", async (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({ available: false, currency: "EUR" });
});

// Opaque, order-scoped token: status can be checked after the hosted payment redirect,
// without exposing personal order data or accepting a guessed order ID.
const statusToken = (orderId: number) =>
  createHmac("sha256", process.env.SESSION_SECRET || "")
    .update("trosheen-checkout:" + orderId)
    .digest("hex");

checkoutRouter.get("/status/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const token = String(req.query.token || "");
    if (!Number.isSafeInteger(id) || id <= 0 || !/^[a-f0-9]{64}$/.test(token)) {
      return res.status(400).json({ message: "Invalid order status request." });
    }
    const actual = Buffer.from(token, "hex");
    const expected = Buffer.from(statusToken(id), "hex");
    if (!timingSafeEqual(actual, expected)) {
      return res.status(404).json({ message: "Order not found." });
    }
    const [order] = await db.select({ status: orders.status }).from(orders)
      .where(eq(orders.id, id)).limit(1);
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.setHeader("Cache-Control", "no-store");
    return res.json({ status: order.status });
  } catch (error) {
    next(error);
  }
});


interface CartItem {
  productId: number | string;
  quantity: number;
  variant?: string;
  set?: Selection;
  expectedCents?: number;
}

interface ShippingAddress {
  name: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

interface AuthenticatedRequest extends Request {
  user?: Express.User;
}

const createCheckoutSchema = z.object({
  body: z.object({
    mode:z.enum(["request","online"]),
    items: z
      .array(
        z.object({
          productId: z.union([z.number().int().positive(), z.string().min(1)]),
          quantity: z.number().int().positive().max(99),
          variant: z.string().max(1000).optional(),
          set: setSchema.optional(),
          expectedCents:z.number().int().nonnegative().optional(),
        })
      )
      .min(1)
      .max(50),
    shippingAddress: z.object({
      name: z.string().trim().min(1).max(150),
      phone: z.string().trim().regex(/^\+?[0-9\s().-]{7,25}$/),
      street: z.string().trim().min(1).max(200),
      city: z.string().trim().min(1).max(100),
      postalCode: z.string().trim().min(1).max(40),
      country: z.string().trim().min(1).max(100),
    }),
    email: z.string().trim().email().max(254),
  }),
});

checkoutRouter.post(
  "/create-session",
  validateRequest(createCheckoutSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      // Requests remain pending until the workshop confirms payment and stock.
      const requestOnly = req.body.mode === "request";
      // Keep the provider integration for a future launch. No hosted checkout on this storefront.
      if (!requestOnly && (req.body.mode !== "online" || process.env.STOREFRONT_ONLINE_PAYMENTS !== "true")) {
        return res.status(503).json({code:"PAYMENT_UNAVAILABLE",message:"Online payments are not available yet."});
      }
      const paymentContext = requestOnly ? null : await getSumupCheckoutContext();
      const { items, shippingAddress, email } = req.body as {
        items: CartItem[];
        shippingAddress: ShippingAddress;
        email: string;
      };

      const productIds = Array.from(
        new Set(
          items
            .filter((item) => typeof item.productId === "number")
            .map((item) => item.productId as number)
        )
      );

      const studio = await readStudio();
      const foundProducts = productIds.length
        ? (await db.select().from(products).where(inArray(products.id, productIds)))
            .map((product) => storefrontProduct(product, studio.zeroPrices))
        : [];

      if (foundProducts.length !== productIds.length) {
        return res.status(400).json({ message: "Some pieces were not found." });
      }

      // Validate cumulative quantities across all lines for the same product.
      const requestedQuantities = new Map<number, number>();
      for (const item of items) {
        if (typeof item.productId === "string" && !/^custom-set-[a-zA-Z0-9-]{1,70}$/.test(item.productId)) {
          return res.status(400).json({ message: "A selected piece is not valid." });
        }
        if (typeof item.productId !== "number") continue;
        const product = foundProducts.find((candidate) => candidate.id === item.productId);
        if (item.set || !product || !product.published || Math.round(Number(product.price)*100)!==item.expectedCents) {
          return res.status(400).json({ message: "A selected piece is not available." });
        }
        requestedQuantities.set(item.productId, (requestedQuantities.get(item.productId) || 0) + item.quantity);
      }
      for (const [productId, quantity] of Array.from(requestedQuantities)) {
        const product = foundProducts.find((candidate) => candidate.id === productId)!;
        if (Number(product.stock ?? 0) < quantity) {
          return res.status(400).json({ message: product.name + " does not have enough stock for that quantity." });
        }
      }

      const customItems = items.filter(
        (item) => typeof item.productId === "string" && item.productId.startsWith("custom-")
      );

      const pricedItems = items.map((item) => {
        if (typeof item.productId === "number") {
          const product = foundProducts.find((candidate) => candidate.id === item.productId)!;
          return {
            item,
            unitPrice: Number(product.price),
            variant: item.variant?.trim() || null,
          };
        }

        const result = item.set && quote(studio, item.set);
        if(!result || Math.round(result.unitPrice*100)!==item.expectedCents)throw new Error("INVALID_CUSTOM_CONFIGURATION");
        return {item,...result};
      });

      const totalAmount = Number(pricedItems.reduce(
        (sum, priced) => sum + priced.unitPrice * priced.item.quantity,
        0
      ).toFixed(2));

      if (!Number.isFinite(totalAmount) || totalAmount < 0 ||
          (totalAmount === 0 && !(requestOnly && studio.zeroPrices))) {
        return res.status(400).json({ message: "Unable to calculate a valid order total." });
      }

      const order = await db.transaction(async (tx) => {
        let customProductId:number|undefined;
        if(customItems.length){
          const slug="trosheen-custom-set";
          await tx.insert(products).values({slug,name:"Trosheen · Baltic Relief",description:"Custom set",price:"0.00",category:"Custom",published:false,stock:0}).onConflictDoNothing({target:products.slug});
          const [row]=await tx.select({id:products.id}).from(products).where(eq(products.slug,slug)).limit(1);
          customProductId=row.id;
        }
        const [createdOrder] = await tx
          .insert(orders)
          .values({
            userId: req.user?.id,
            totalAmount: totalAmount.toFixed(2),
            status: "pending",
            requestOnly,
            shippingAddress: { ...shippingAddress, email },
          })
          .returning();

        await tx.insert(orderItems).values(
          pricedItems.map(({ item, unitPrice, variant }) => ({
            orderId: createdOrder.id,
            productId:
              typeof item.productId === "number"
                ? item.productId
                : (customProductId as number),
            quantity: item.quantity,
            price: unitPrice.toFixed(2),
            variant,
            setConfiguration: item.set,
          }))
        );

        return createdOrder;
      });

      if (!paymentContext) return res.status(201).json({orderId:order.id,request:true});
      const publicBaseUrl = paymentContext.siteUrl;
      const checkout = await createSumupCheckout({
        context: paymentContext,
        amount: totalAmount,
        orderId: order.id.toString(),
        successUrl: publicBaseUrl + "/order-confirmation?order_id=" + order.id + "&token=" + statusToken(order.id),
        callbackUrl: publicBaseUrl + "/api/checkout/webhook",
      });
      return res.json({orderId:order.id,sessionId:checkout.id,sessionUrl:checkout.hosted_checkout_url});
    } catch (error: any) {
      if (error?.message === "INVALID_CUSTOM_CONFIGURATION") {
        return res.status(400).json({
          message: "A custom option is no longer available. Please review the custom piece before checkout.",
        });
      }

      if (error instanceof SumupError) return res.status(error.statusCode).json({code:"PAYMENT_UNAVAILABLE",message:"Unable to start online payment."});
      next(error);
    }
  }
);

checkoutRouter.post("/webhook", async (req, res, next) => {
  try {
    if (req.body?.event_type && req.body.event_type !== "CHECKOUT_STATUS_CHANGED") return res.status(204).end();
    const checkoutId = req.body?.id || req.body?.checkout_id;

    if (!checkoutId || typeof checkoutId !== "string") {
      return res.status(204).end();
    }

    // Looks up the original checkout binding, even if payments are now disabled or the merchant changed.
    const checkout = await verifySumupCheckout(checkoutId);
    if (!checkout) return res.status(204).end();
    const reference = String(checkout?.checkout_reference ?? "");
    if (!/^[1-9][0-9]*$/.test(reference)) {
      return res.status(204).end();
    }
    const orderId = Number(reference);
    if (!Number.isSafeInteger(orderId)) {
      return res.status(204).end();
    }

    if (checkout.status === "PAID") {
      // Exact ID/reference/merchant/currency/amount were verified by the payment service.
      try {
        await db.transaction(async (tx) => {
          // Claim order once; concurrent webhook deliveries cannot decrement twice.
          const [claimedOrder] = await tx
            .update(orders)
            .set({ status: "payment_confirming", paymentMethodId: checkoutId, updatedAt: new Date() })
            .where(and(eq(orders.id, orderId), eq(orders.status, "pending"),
              eq(orders.paymentMethodId, checkoutId),
              eq(orders.totalAmount, Number(checkout.amount).toFixed(2))))
            .returning({ id: orders.id });

          if (!claimedOrder) return;

          const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
          const quantityByProduct = new Map<number, number>();
          for (const item of items) {
            const [product] = await tx.select().from(products).where(eq(products.id, item.productId)).limit(1);
            if (!product || product.slug === "custom-candle-builder" || product.slug === "trosheen-custom-set") continue;
            quantityByProduct.set(item.productId, (quantityByProduct.get(item.productId) || 0) + item.quantity);
          }

          for (const [productId, quantity] of Array.from(quantityByProduct)) {
            // Atomic decrement prevents competing paid orders from overselling.
            const [updated] = await tx
              .update(products)
              .set({ stock: sql`${products.stock} - ${quantity}`, updatedAt: new Date() })
              .where(and(eq(products.id, productId), gte(products.stock, quantity)))
              .returning({ id: products.id });
            if (!updated) throw new Error("PAID_STOCK_CONFLICT");
          }

          await tx.update(orders)
            .set({ status: "processing", updatedAt: new Date() })
            .where(eq(orders.id, orderId));
          await queuePaidWorkshopOrder(tx, orderId, "paid");
        });
      } catch (error: any) {
        if (error?.message !== "PAID_STOCK_CONFLICT") throw error;
        // Paid already: retain order for staff rather than oversell or lose payment.
        console.error("Paid order needs manual stock resolution:", orderId, checkoutId);
        await db.transaction(async (tx) => {
          const [flagged] = await tx.update(orders)
            .set({ status: "payment_review", paymentMethodId: checkoutId, updatedAt: new Date() })
            .where(and(eq(orders.id, orderId), eq(orders.status, "pending"),
              eq(orders.paymentMethodId, checkoutId),
              eq(orders.totalAmount, Number(checkout.amount).toFixed(2))))
            .returning({ id: orders.id });
          if (flagged) await queuePaidWorkshopOrder(tx, orderId, "payment_review");
        });
      }
    }

    res.status(204).end();
  } catch (error) {
    console.error("SumUp webhook verification failed", error instanceof SumupError ? error.code : "INTERNAL_ERROR");
    // Non-2xx asks SumUp to retry; never acknowledge an unverified transient failure as successful.
    res.status(503).end();
  }
});
