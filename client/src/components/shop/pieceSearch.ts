import { purpose, exampleLabel } from "./atelier";
import type { Language, Piece } from "../../../../shared/setStudio";

const veidoliSelection = ["76_Plivurs", "82_Skaviens", "69_Adijums", "73_Pumpurs", "81_Domas", "74_Miers", "71_Meness", "72_Sauja"];

// Keep one sequence on the home rail, the edition shelf and the preview arrows.
// Unfeatured pieces retain their relative order from the workshop.
export function editionPieces(pieces: Piece[], collection: string) {
  const members = pieces.filter(p => p.active && p.collection === collection);
  if (collection !== "Veidoli") return members;
  const rank = (p: Piece) => {
    const index = veidoliSelection.indexOf(p.id);
    return index < 0 ? veidoliSelection.length : index;
  };
  return members.sort((a, b) => rank(a) - rank(b));
}

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function matchesPiece(piece: Piece, term: string, language: Language, category = "") {
  const needle = normalize(term.trim());
  // Old model IDs can have a different name from the finished piece.
  // Allow catalogue codes, but keep word searches on the visible copy.
  if (!needle || normalize(piece.id).startsWith(needle)) return true;
  const haystack = normalize([
    piece.collection, ...Object.values(piece.name), piece.detail[language], category,
    purpose(piece, language), exampleLabel(piece, language),
  ].join(" "));
  return needle.split(/\s+/).every(word => haystack.includes(word));
}
