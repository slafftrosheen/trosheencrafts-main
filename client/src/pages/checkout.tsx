import {useBasketCopy} from "@/components/shop/SetCollection";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2, Send, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCartStore } from "@/lib/stores/cartStore";
import { apiClient } from "@/lib/apiClient";
import { toast } from "sonner";
import { useLanguage } from "@/lib/LanguageContext";
import { LazyImage } from "@/components/shared/LazyImage";
import { useSetText } from "@/lib/setCopy";

function checkoutSchema(t: (key: string) => string) {
  return z.object({
    email: z.string().trim().email(t("forms.invalid_email")),
    name: z.string().trim().min(2, t("forms.min_2")).max(100, t("forms.too_long")),
    phone: z.string().trim().regex(/^\+?[0-9\s().-]{7,25}$/, t("checkout.shipping.phone_invalid")),
    street: z.string().trim().min(5, t("forms.min_5")).max(200, t("forms.too_long")),
    city: z.string().trim().min(2, t("forms.min_2")).max(100, t("forms.too_long")),
    postalCode: z.string().trim().min(3, t("forms.min_3")).max(24, t("forms.too_long")),
    country: z.string().trim().min(2, t("forms.min_2")).max(100, t("forms.too_long")),
  });
}
type CheckoutFormData = z.infer<ReturnType<typeof checkoutSchema>>;

export default function CheckoutPage() {
  const [, navigate] = useLocation();
  const { items, getTotalPrice } = useCartStore();
  const [loading, setLoading] = useState(false);
  const { t } = useLanguage();
  const st=useSetText(),basketCopy=useBasketCopy();
  const stale=items.some(item=>basketCopy(item).stale);
  const [sent,receipt]=useState<number>();
  const totalPrice = getTotalPrice();
  const hasStockIssue = stale||items.some(item => item.maxStock !== undefined && item.quantity > item.maxStock);

  useEffect(() => {
    if (items.length === 0&&!sent) {
      navigate("/shop");
    }
  }, [items.length, navigate,sent]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema(t)),
  });

  const onSubmit = async (data: CheckoutFormData) => {
    if (hasStockIssue) { toast.error(stale?st("stale"):t("cart.stock_issue")); return; }
    try {
      setLoading(true);
      const response = await apiClient.post<{request:boolean;orderId:number}>("/checkout/create-session", {
        mode:"request",
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          variant:item.set?undefined:item.variant,
          expectedCents:Math.round(item.price*100),
          set:item.set,
        })),
        shippingAddress: data,
        email: data.email,
      });

      if (!response.request||!response.orderId)throw new Error("Missing receipt");
      receipt(response.orderId);
      useCartStore.getState().clearCart();
      window.scrollTo(0,0);
    } catch (error: any) {
      console.error("Checkout error:", error);
      toast.error(st("error"));
      setLoading(false);

    }
  };

  if(sent)return <div className="wrap section"><p className="eyebrow">Trosheen · № {sent}</p><h1>{st("sent")}</h1><p className="lead">{st("free")}. {st("followUp")}</p><Link className="btn" href="/shop">{t("v4.nav.shop")}</Link></div>;
  if (items.length === 0) return null;

  const fieldClass = "h-12 rounded-xl border-border bg-card px-4";

  return (
    <div className="page-shell">
      <div className="site-container">
        <Link
          href="/cart"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("cart.basket")}
        </Link>
        <p className="eyebrow">{t("checkout.title")}</p>
        <h1 className="display-title mt-4">{t("checkout.title")}</h1>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-14">
          <section className="surface p-6 sm:p-8 md:p-10">
            <h2 className="font-serif text-3xl font-semibold">{t("checkout.shipping.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("checkout.shipping.desc")}</p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={loading} className="mt-8 space-y-6">
              <p className="rounded-xl bg-[#e6ebdf] p-4">{st("manual")}</p>
              <div className="space-y-2">
                <Label htmlFor="checkout-email">{t("checkout.shipping.email")}</Label>
                <Input id="checkout-email" type="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "checkout-email-error" : undefined} required {...register("email")} className={fieldClass} disabled={loading} autoComplete="email" />
                {errors.email && <p id="checkout-email-error" role="alert" className="text-xs text-destructive">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkout-name">{t("checkout.shipping.name")}</Label>
                <Input id="checkout-name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "checkout-name-error" : undefined} required {...register("name")} className={fieldClass} disabled={loading} autoComplete="name" />
                {errors.name && <p id="checkout-name-error" role="alert" className="text-xs text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkout-phone">{t("checkout.shipping.phone")}</Label>
                <Input id="checkout-phone" type="tel" autoComplete="tel" required
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
                  {...register("phone")} className={fieldClass} disabled={loading} />
                {errors.phone && <p id="checkout-phone-error" role="alert"
                  className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkout-street">{t("checkout.shipping.street")}</Label>
                <Input id="checkout-street" aria-invalid={!!errors.street} aria-describedby={errors.street ? "checkout-street-error" : undefined} required {...register("street")} className={fieldClass} disabled={loading} autoComplete="street-address" />
                {errors.street && <p id="checkout-street-error" role="alert" className="text-xs text-destructive">{errors.street.message}</p>}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="checkout-city">{t("checkout.shipping.city")}</Label>
                  <Input id="checkout-city" aria-invalid={!!errors.city} aria-describedby={errors.city ? "checkout-city-error" : undefined} required {...register("city")} className={fieldClass} disabled={loading} autoComplete="address-level2" />
                  {errors.city && <p id="checkout-city-error" role="alert" className="text-xs text-destructive">{errors.city.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="checkout-postalCode">{t("checkout.shipping.postal")}</Label>
                  <Input id="checkout-postalCode" aria-invalid={!!errors.postalCode} aria-describedby={errors.postalCode ? "checkout-postalCode-error" : undefined} required {...register("postalCode")} className={fieldClass} disabled={loading} autoComplete="postal-code" />
                  {errors.postalCode && <p id="checkout-postalCode-error" role="alert" className="text-xs text-destructive">{errors.postalCode.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkout-country">{t("checkout.shipping.country")}</Label>
                <Input id="checkout-country" aria-invalid={!!errors.country} aria-describedby={errors.country ? "checkout-country-error" : undefined} required {...register("country")} className={fieldClass} disabled={loading} autoComplete="country-name" />
                {errors.country && <p id="checkout-country-error" role="alert" className="text-xs text-destructive">{errors.country.message}</p>}
              </div>

              {hasStockIssue && <p className="text-sm text-destructive" role="alert">{stale?st("stale"):t("cart.stock_issue")}</p>}
              <Button type="submit" size="lg" className="w-full" disabled={loading || hasStockIssue}>
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    {st("send")} · €{totalPrice.toFixed(2)}
                  </>
                )}
              </Button>

              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Mail className="h-4 w-4 text-primary" />
                {st("offline")}
              </div>
            </form>
          </section>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="surface p-6 sm:p-7">
              <h2 className="font-serif text-2xl font-semibold">{t("checkout.summary.title")}</h2>
              <div className="mt-6 space-y-5">
                {items.map((item) => (
                  <div key={String(item.id) + (item.variant || "")} className="flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                      {item.image ? <LazyImage src={item.image} alt={basketCopy(item).name} className="h-full w-full object-cover" /> : <img src="/brand/icons/candle.svg" alt="" className="h-full w-full object-contain p-3 opacity-65" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{basketCopy(item).name}</p>
                      {item.variant&&<p className="whitespace-pre-line text-xs">{basketCopy(item).details}</p>}
                      <p className="text-xs text-muted-foreground">
                        {t("checkout.summary.qty")}: {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold">€{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-border pt-5">
                <div className="flex items-end justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    {t("checkout.summary.total")}
                  </span>
                  <span className="font-serif text-3xl font-semibold">€{totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
