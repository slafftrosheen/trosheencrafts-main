import type { Language, Piece } from "../../../../shared/setStudio";

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function matchesPiece(piece: Piece, term: string, language: Language, category = "") {
  const needle = normalize(term.trim());
  return !needle || normalize([
    piece.collection, piece.id, ...Object.values(piece.name), piece.detail[language], category,
  ].join(" ")).includes(needle);
}
