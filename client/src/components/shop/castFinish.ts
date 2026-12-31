import { allowed, local, type Finish, type Piece, type Studio } from "../../../../shared/setStudio";

// A sample of the two photographed casts. It must never enter a price quote.
export const antiqueBronze: Finish = {
  id: "veidoli-bronze",
  name: local("Antique bronze", "Antīka bronza", "Античная бронза", "Antyczny brąz", "Антична бронза"),
  texture: "plain",
  color: "#39251a",
  accent: "#c4964e",
  active: true,
  cents: 0,
};

export const graphite: Finish = {
  ...antiqueBronze,
  id: "veidoli-graphite",
  name: local("Graphite", "Grafīts", "Графит", "Grafit", "Графіт"),
  color: "#292926",
  accent: "#7e7d77",
};

export function previewFinishes(studio: Studio, piece: Piece) {
  const finishes = studio.finishes.filter((f) => f.active && allowed(piece.finishes, f.id));
  const isOriginal = piece.preview && piece.candle && !piece.finishes.length &&
    ["76_Plivurs", "82_Skaviens"].includes(piece.id) && piece.model === "/sets/" + piece.id + ".glb";
  if (!isOriginal) return finishes;
  const extras = piece.id === "82_Skaviens" ? [antiqueBronze, graphite] : [antiqueBronze];
  return [...finishes, ...extras.flatMap(sample => {
    const config = sample === graphite ? studio.presentation?.graphite : studio.presentation?.bronze;
    if (config === null || studio.finishes.some(f => f.id === sample.id)) return [];
    if (!config) return [sample];
    const name = { ...sample.name };
    for (const key of Object.keys(name) as (keyof typeof name)[]) name[key] = config.name?.[key] || name[key];
    return [{ ...sample, color: config.color, accent: config.accent, name }];
  })];
}

// Match the curated plates where the workshop still offers these finishes.
const veidoliFinishes: Record<string, string> = {
  "67_Pinums": "amber",
  "70_Bante": "pink",
  "71_Meness": "silver",
  "73_Pumpurs": "terracotta",
  "76_Plivurs": "natural-white",
  "80_Atbalss": "champagne",
  "82_Skaviens": antiqueBronze.id,
};

export function previewFinishId(studio: Studio, piece?: Piece) {
  if (!piece) return studio.finishes[0].id;
  const samples = previewFinishes(studio, piece);
  const preferred = piece.preview && piece.collection === "Veidoli" &&
    piece.model === "/sets/" + piece.id + ".glb" && !piece.finishes.length
    ? veidoliFinishes[piece.id] : undefined;
  return (samples.find(f => f.id === piece.display?.finish) ?? samples.find(f => f.id === preferred) ?? samples[0] ?? studio.finishes[0]).id;
}

export function swatch(f: Finish) {
  if (f.surface?.swatch) return `url("${f.surface.swatch}") center / cover, ${f.color}`;
  // The accent and ground colours stay live when a workshop finish is edited.
  let polish = f.color;
  if (f.id === antiqueBronze.id || f.id === graphite.id)
    polish = `linear-gradient(125deg,${f.color} 5%,${f.accent} 28%,${f.color} 84%)`;
  else if (f.texture !== "plain")
    polish = `linear-gradient(126deg, ${f.color} 7%, ${f.accent} 12%, ${f.color} 14% 41%, ${f.accent} 44%, ${f.color} 48% 70%, ${f.accent} 79%, ${f.color} 82%)`;
  return `url(/sets/swatch.webp) center / cover, ${polish}`;
}
