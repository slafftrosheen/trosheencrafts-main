import type { Piece } from "../../../../shared/setStudio";
import variants from "./lampViews.json";

// Keep artisan uploads and basket lines untouched. A shade belongs only to a preview.
export function shadesFor(piece?: Piece) {
  if (
    !piece?.preview ||
    !Object.prototype.hasOwnProperty.call(variants, piece.id) ||
    piece.model !== "/sets/" + piece.id + ".glb"
  )
    return [];
  return variants[piece.id as keyof typeof variants];
}

export function previewOf(piece: Piece | undefined, requested?: string | null) {
  const options = shadesFor(piece);
  const selected = options.find((option) => option.id === requested) ??
    options.find((option) => option.model === piece?.model);
  if (!selected || !piece || selected.model === piece.model) return piece;
  const [width, depth, height] = selected.size;
  const size: Piece["size"] = [width, depth, height];
  return { ...piece, size, model: selected.model, image: selected.image };
}

export function studioAsset(url: string) {
  if (/^\/sets\/[\w/-]+\.webp$/.test(url)) return url + "?surface=20261231";
  return /^\/sets\/[\w/-]+\.glb$/.test(url) ? url + "?surface=20261230" : url;
}

// Only rewrite a direct lamp link. A basket, preset or custom upload keeps its own URL.
export function lampLink(href: string, piece: Piece, shade: string, lit: boolean) {
  const url = new URL(href);
  const query = url.searchParams;
  const source = query.get("piece");
  if (
    query.has("edit") || query.has("set") || !source ||
    !Object.prototype.hasOwnProperty.call(variants, source) ||
    !shadesFor(piece).some((option) => option.id === shade)
  ) return;
  query.set("piece", piece.id);
  query.set("shade", shade);
  if (lit) query.set("light", "1");
  else query.delete("light");
  return url.href;
}

// Leaving a direct preview should also leave it on refresh or when sharing the URL.
export function leaveLampLink(href: string, piece?: Piece) {
  if (!piece?.preview || piece.model !== "/sets/" + piece.id + ".glb") return;
  if (!piece.collection && !shadesFor(piece).length) return;
  const url = new URL(href);
  const query = url.searchParams;
  if (query.get("piece") !== piece.id || query.has("set") || query.has("edit")) return;
  for (const key of ["piece", "shade", "light"]) query.delete(key);
  return url.href;
}
