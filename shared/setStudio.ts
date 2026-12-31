import { z } from "zod";
import { collectionName, pieceDisplay, presetDisplay, presentationSchema, surfaceSchema } from "./studioDisplay";
import { validLayout, withDefaults, mountLabel } from "./trayPlacement";

export const languages = ["en", "lv", "ru", "pl", "uk"] as const;
export type Language = (typeof languages)[number];
export const local = (en: string, lv: string, ru: string, pl: string, uk: string) => ({ en, lv, ru, pl, uk });
const label = z.string().trim().min(1).max(100);
const names = z.object(localSchema(label));
function localSchema<T extends z.ZodTypeAny>(type: T) {
  return { en: type, lv: type, ru: type, pl: type, uk: type };
}
const copy = z.object(localSchema(z.string().trim().min(1).max(800)));
const id = z.string().regex(/^[A-Za-z0-9_-]{1,70}$/);
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
const path = z
  .string()
  .max(800)
  .regex(/^(?:\/sets\/|https:\/\/[a-z0-9.-]+\/)[a-zA-Z0-9_/-]+\.(webp|jpe?g|png|glb)$/i);
export const groups = ["light", "tray", "gift", "green", "home", "desk"] as const;
export const textures = ["plain", "champagne", "gold", "silver"] as const;
const option = z.object({ id, name: names, cents: z.number().int().min(0).max(999999), active: z.boolean() });
const finish = option.extend({ color: hex, accent: hex, texture: z.enum(textures), surface: surfaceSchema.optional() });
const piece = option.extend({
  display: pieceDisplay.optional(),
  group: z.enum(groups),
  collection: collectionName.optional(),
  detail: copy,
  size: z.tuple([z.number().positive(), z.number().positive(), z.number().positive()]),
  image: path.regex(/\.(webp|jpe?g|png)$/),
  model: path.regex(/\.glb$/),
  candle: z.boolean(),
  preview: z.boolean(),
  finishes: z.array(id),
  waxes: z.array(id),
  scents: z.array(id),
  waxRadius: z.number().min(0).max(300),
  waxLevel: z.number().min(0).max(500),
  deck: z.number().min(0).max(100),
  seats: z.array(z.tuple([z.number(), z.number()])).max(6),
  fits: z.array(id),
});
export const lineSchema = z
  .object({
    piece: id,
    finish: id,
    wax: id.optional(),
    scent: id.optional(),
    mount: z.object({ tray: z.number().int().min(0).max(7), seat: z.number().int().min(0).max(5) })
      .strict().nullable().optional(),
  })
  .strict();
const preset = z.object({
  display: presetDisplay.optional(),
  id,
  name: names,
  image: path.regex(/\.(webp|jpe?g|png)$/),
  lines: z.array(lineSchema).min(1).max(8),
  active: z.boolean(),
});
export const setSchema = z
  .object({
    lines: z.array(lineSchema).min(1).max(8),
    note: z.string().trim().max(250),
    cents: z.number().int().nonnegative(),
    revision: z.number().int().nonnegative(),
  })
  .strict();
export const studioSchema = z
  .object({
    revision: z.number().int().nonnegative(),
    enabled: z.boolean(),
    zeroPrices: z.boolean().optional(),
    promote: z.boolean(),
    presentation: presentationSchema.optional(),
    title: names,
    intro: copy,
    info: copy,
    min: z.number().int().min(1).max(8),
    max: z.number().int().min(1).max(8),
    pieces: z.array(piece).min(1).max(300),
    finishes: z.array(finish).min(1).max(80),
    waxes: z.array(option.extend({ color: hex })).max(80),
    scents: z.array(option).max(80),
    presets: z.array(preset).max(24),
  })
  .superRefine((s, ctx) => {
    const error = (message: string) => ctx.addIssue({ code: "custom", message });
    for (const key of ["pieces", "finishes", "waxes", "scents", "presets"] as const) {
      if (new Set(s[key].map((o) => o.id)).size !== s[key].length) error("Duplicate ID in " + key);
    }
    if (s.min > s.max) error("Check the set size");
    for (const p of s.pieces) {
      const prop = p.display?.prop;
      if (prop?.kind === "model" && !prop.model) error(p.id + " · Загрузите модель аксессуара");
      if (prop?.kind === "wax" && !p.candle) error(p.id + " · Воск доступен только для свечи");
      const shades = p.display?.shades;
      if (shades && new Set(shades.map(o => o.id)).size !== shades.length) error(p.id + " · Повторяется код абажура");
      for (const key of ["finishes", "waxes", "scents"] as const) {
        if (key !== "finishes" && !p.candle) continue;
        if (p.active && !p.preview && !s[key].some((o) => o.active && allowed(p[key], o.id)))
          error(p.id + " · " + key);
      }
      if (p.candle && (!p.waxRadius || !p.waxLevel)) error(p.id + " · wax");
      if (!p.cents && !p.preview) error(p.id + " · price");
    }
    if (s.enabled && !s.pieces.some((p) => p.active && !p.preview)) error("No available pieces");
  });
export type Studio = z.infer<typeof studioSchema>;
export type Piece = Studio["pieces"][number];
export type Line = z.infer<typeof lineSchema>;
export type Selection = z.infer<typeof setSchema>;
export type Finish = Studio["finishes"][number];

// Keep the editable catalogue (including all surcharges) intact while prices are paused.
export function storefrontStudio(studio: Studio): Studio {
  if (!studio.zeroPrices) return studio;
  const zero = <T extends { cents: number }>(option: T) => ({ ...option, cents: 0 });
  return {
    ...studio,
    pieces: studio.pieces.map(zero),
    finishes: studio.finishes.map(zero),
    waxes: studio.waxes.map(zero),
    scents: studio.scents.map(zero),
  };
}

export function storefrontProduct<T extends { price: string }>(product: T, zeroPrices?: boolean) {
  return zeroPrices ? { ...product, price: "0.00" } : product;
}
export const allowed = (ids: string[], key: string) => !ids.length || ids.includes(key);
export function firstLine(s: Studio, p: Piece, prefer?: string): Line {
  const colors = s.finishes.filter((f) => f.active && allowed(p.finishes, f.id));
  const firstOption = (key: "waxes" | "scents", preferred?: string) => {
    const choices = s[key].filter(o => o.active && allowed(p[key], o.id));
    return (choices.find(o => o.id === preferred) ?? choices[0])?.id;
  };
  return {
    piece: p.id,
    finish: (colors.find((f) => f.id === prefer) || colors.find(f => f.id === p.display?.finish) || colors[0])?.id || "",
    ...(p.candle
      ? {
          wax: firstOption("waxes", p.display?.wax),
          scent: firstOption("scents", p.display?.scent),
        }
      : {}),
  };
}
export function resolveLine(s: Studio, line: Line) {
  const p = s.pieces.find((o) => o.id === line.piece && o.active && !o.preview);
  if (!p) return;
  const f = s.finishes.find((o) => o.active && o.id === line.finish && allowed(p.finishes, o.id));
  const w = s.waxes.find((o) => o.active && o.id === line.wax && allowed(p.waxes, o.id));
  const a = s.scents.find((o) => o.active && o.id === line.scent && allowed(p.scents, o.id));
  if (!f || (p.candle ? !w || !a : line.wax !== undefined || line.scent !== undefined)) return;
  return { p, f, w, a, cents: s.zeroPrices ? 0 : p.cents + f.cents + (w?.cents || 0) + (a?.cents || 0) };
}
export type ResolvedLine = NonNullable<ReturnType<typeof resolveLine>>;
export function describe(r: ResolvedLine, lang: Language) {
  return [r.p, r.f, r.w, r.a]
    .filter(Boolean)
    .map((o) => o!.name[lang])
    .join(" · ");
}
export function usableSet(s: Studio, lines: Line[]) {
  const resolved = lines.map((l) => resolveLine(s, l));
  return resolved.length > 0 && resolved.length <= s.max && resolved.every(Boolean)
    && validLayout(resolved.map((r) => r!.p), lines);
}
export function arrangeSet(s: Studio, lines: Line[]) {
  return withDefaults(lines.map((l) => resolveLine(s, l)!.p), lines);
}
export function describeSet(s: Studio, lines: Line[], lang: Language) {
  const resolved = lines.map((l) => resolveLine(s, l)!);
  const parts = resolved.map((r) => r.p);
  const layout = withDefaults(parts, lines);
  return resolved.map((r, i) => describe(r, lang) + mountLabel(parts, layout[i].mount, lang)).join("\n");
}
export function availablePresets(s: Studio) {
  return s.presets.filter(
    (k) =>
      k.active &&
      k.lines.length >= s.min &&
      k.lines.length <= s.max &&
      usableSet(s, k.lines),
  ).sort((a, b) => (a.display?.rank ?? 1000) - (b.display?.rank ?? 1000));
}
export function quote(s: Studio, set: Selection) {
  if (!s.enabled || s.revision !== set.revision || set.lines.length < s.min || set.lines.length > s.max)
    return;
  const lines = set.lines.map((l) => resolveLine(s, l));
  if (lines.some((l) => !l)) return;
  const cents = lines.reduce((v, r) => v + r!.cents, 0);
  if (cents !== set.cents) return;
  const parts = lines.map((l) => l!.p);
  if (!validLayout(parts, set.lines)) return;
  const placement = withDefaults(parts, set.lines);
  const variant = lines.map((r, i) => {
    const m = placement[i].mount;
    const target = m ? " → Tray #" + (m.tray + 1) + " [" + parts[m.tray].id + "] · Spot " + (m.seat + 1) +
      " · XYZ (" + [...parts[m.tray].seats[m.seat], parts[m.tray].deck].join(", ") + ") mm" : "";
    return i + 1 + ". " + describe(r!, "en") + " [" + r!.p.id + "]" + target;
  }).join("\n");
  return { unitPrice: cents / 100, variant: variant + (set.note ? "\n✎ " + set.note : "") };
}
