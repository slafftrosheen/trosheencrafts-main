import { z } from "zod";

// Optional overrides live with the versioned catalogue. Existing editions keep
// their measured defaults until the workshop opts into a change.
export const examples = [
  "wax",
  "teaLight",
  "led",
  "tray",
  "card",
  "ringCard",
  "rings",
  "twin",
  "vase",
  "plant",
  "stem",
  "coaster",
  "tea",
  "soap",
  "brushes",
  "cotton",
  "spoon",
  "napkins",
  "clips",
  "cables",
  "glasses",
  "charger",
  "remotes",
  "box",
  "lid",
  "studs",
  "pencils",
  "phone",
  "bowl",
  "trough",
  "leaves",
  "pearls",
  "grasses",
  "leaf",
  "bust",
  "model",
  "keys",
  "perfume",
  "bangle",
  "glassesPen",
  "pen",
] as const;
export type Example = (typeof examples)[number];
const id = z.string().regex(/^[A-Za-z0-9_-]{1,70}$/);
// Collection names double as visible headings, including Latvian diacritics.
export const collectionName = z.string().trim().min(1).max(70);
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
const label = z.string().trim().max(100).optional();
const localized = z.object({ lv: label, en: label, ru: label, pl: label, uk: label });
const file = z
  .string()
  .max(800)
  .regex(/^(?:\/(?:sets|editorial|atelier)\/|https:\/\/[a-z0-9.-]+\/)[\w/-]+\.(?:webp|jpe?g|png|glb)$/i);
export const displayImage = file.regex(/\.(?:webp|jpe?g|png)$/i);
const glb = file.regex(/\.glb$/i);
const percent = z.number().min(0).max(200).optional();
const mm = z.number().min(-500).max(500).optional();

export const lightingSchema = z.object({
  key: percent,
  fill: percent,
  rim: percent,
  grain: percent,
  softness: z.number().min(20).max(180).optional(),
  exposure: z.number().min(45).max(155).optional(),
  backdrop: hex.optional(),
});
export type Lighting = z.infer<typeof lightingSchema>;
export const presentationSchema = z.object({
  lighting: lightingSchema.optional(),
  examplesOn: z.boolean().optional(),
  catalogueOrder: z.boolean().optional(),
  featuredCollection: collectionName.optional(),
  showDimensions: z.boolean().optional(),
  thumbnailScale: z.number().min(65).max(110).optional(),
  cardBackdrop: hex.optional(),
  seal: displayImage.nullable().optional(),
  // Sample finishes are offered on preview pieces only.
  bronze: z.object({ color: hex, accent: hex, name: localized.optional() }).nullable().optional(),
  graphite: z.object({ color: hex, accent: hex, name: localized.optional() }).nullable().optional(),
});
export const surfaceSchema = z.object({
  roughness: z.number().min(0.12).max(1).optional(),
  metalness: z.number().min(0).max(1).optional(),
  textureScale: z.number().min(25).max(400).optional(),
  pattern: displayImage.optional(),
  swatch: displayImage.optional(),
  grain: percent,
});
const degrees = z.number().min(-180).max(180).optional();
const view = z.object({
  yaw: degrees,
  elevation: z.number().min(5).max(89).optional(),
  zoom: z.number().min(65).max(180).optional(),
  backdrop: hex.optional(),
  // Missing uses the bundled photograph, null deliberately removes it.
  editorial: displayImage.nullable().optional(),
  rank: z.number().int().min(1).max(999).optional(),
});
export const presetDisplay = view;
export type ViewSettings = z.infer<typeof view>;
export const propSchema = z.object({
  kind: z.enum(["none", ...examples]).optional(),
  visible: z.boolean().optional(),
  scale: z.number().min(20).max(250).optional(),
  x: mm,
  y: mm,
  z: mm,
  angle: degrees,
  print: displayImage.optional(),
  model: glb.optional(),
  label: localized.optional(),
  color: hex.optional(),
});
export type PropSettings = z.infer<typeof propSchema>;
export const pieceDisplay = view.extend({
  prop: propSchema.optional(),
  subtitle: localized.optional(),
  finish: id.optional(),
  wax: id.optional(),
  scent: id.optional(),
  stars: z.boolean().optional(),
  photos: z
    .array(z.object({ src: displayImage, finish: id.optional() }))
    .max(8)
    .optional(),
  shades: z
    .array(
      z.object({
        id,
        name: z.string().trim().min(1).max(65),
        style: z.enum(["classicShade", "modernShade"]),
        model: glb,
        image: displayImage,
        litImage: displayImage.optional(),
        size: z.tuple([z.number().positive(), z.number().positive(), z.number().positive()]),
      }),
    )
    .max(12)
    .optional(),
  base: z
    .object({
      at: z.tuple([z.number().finite(), z.number().finite(), z.number().finite()]),
      supplied: id.optional(),
      choices: z.array(id).max(100),
    })
    .nullable()
    .optional(),
});
export type PieceDisplay = z.infer<typeof pieceDisplay>;
