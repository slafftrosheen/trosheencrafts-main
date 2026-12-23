import { managedKeyFromUrl } from "../lib/r2";
import { Router } from "express";
import { db } from "../db";
import { setStudio } from "../db/schema";
import { and, eq, sql } from "drizzle-orm";
import { adminAuthMiddleware } from "../middleware/auth";

import { studioSchema, availablePresets, storefrontStudio } from "../../shared/setStudio";

export const constructorRouter = Router();
const key = "balticReliefStudio";
export async function readStudio() {
  const [row] = await db.select().from(setStudio).where(eq(setStudio.key, key)).limit(1);
  return studioSchema.parse(row?.value);
}
constructorRouter.get("/", async (_req, res, next) => {
  try {
    const s = storefrontStudio(await readStudio());
    res.set("Cache-Control", "no-store");
    if (!s.enabled) return res.json({ enabled: false, zeroPrices: s.zeroPrices });
    res.json({
      ...s,
      pieces: s.pieces.filter((o) => o.active),
      finishes: s.finishes.filter((o) => o.active),
      waxes: s.waxes.filter((o) => o.active),
      scents: s.scents.filter((o) => o.active),
      presets: availablePresets(s),
    });
  } catch (e) {
    next(e);
  }
});
constructorRouter.get("/admin", adminAuthMiddleware, async (_req, res, next) => {
  try {
    res.set("Cache-Control", "no-store").json(await readStudio());
  } catch (e) {
    next(e);
  }
});
constructorRouter.put("/admin", adminAuthMiddleware, async (req, res, next) => {
  const parsed = studioSchema.safeParse(req.body);
  if (!parsed.success)
    return res
      .status(400)
      .json({ message: parsed.error.issues.map((i) => i.path.join(".") + " " + i.message).join(", ") });
  const assets = [
    ...parsed.data.pieces.flatMap((piece) => [piece.image, piece.model]),
    ...parsed.data.presets.map((preset) => preset.image),
  ];
  if (assets.some((url) => !url.startsWith("/sets/") && !managedKeyFromUrl(url))) {
    return res.status(400).json({ message: "Используйте файлы каталога /sets/ или медиатеки R2." });
  }
  const value = { ...parsed.data, revision: parsed.data.revision + 1 };
  try {
    const saved = await db
      .update(setStudio)
      .set({ value, updatedAt: new Date() })
      .where(
        and(eq(setStudio.key, key), sql`${setStudio.value}->>'revision' = ${String(parsed.data.revision)}`),
      )
      .returning();
    if (!saved.length) return res.status(409).json({ message: "Конфликт версий. Обновите страницу." });
    res.json(value);
  } catch (e) {
    next(e);
  }
});
