import type { Piece } from "../../../../shared/setStudio";
import { antiqueBronze, graphite } from "./castFinish";

type Photograph = { src: string; finish: string };
export const workshopPhotographs: Record<string, readonly Photograph[]> = {
  "76_Plivurs": [
    { src: "/sets/veidoli/plivurs-ivory.jpg", finish: "natural-white" },
    { src: "/sets/veidoli/plivurs-bronze.jpg", finish: antiqueBronze.id },
  ],
  "82_Skaviens": [
    { src: "/sets/veidoli/skaviens-bronze.jpg", finish: antiqueBronze.id },
    { src: "/sets/veidoli/skaviens-graphite.jpg", finish: graphite.id },
  ],
};

// These are photographs of the two workshop originals, not generic swatches.
export function workshopPhotos(piece?: Piece) {
  if (piece?.display?.photos) return piece.display.photos;
  if (!piece?.preview || !piece.candle || piece.model !== "/sets/" + piece.id + ".glb") return [];
  return Object.hasOwn(workshopPhotographs, piece.id) ? workshopPhotographs[piece.id] : [];
}
