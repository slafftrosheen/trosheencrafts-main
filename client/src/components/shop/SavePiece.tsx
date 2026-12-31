import { Heart } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useWishlist } from "@/lib/wishlist";
import type { Subject } from "./atelier";

export const savedKey = (piece: Subject) => ("model" in piece ? "piece:" : "set:") + piece.id;

export function SavePiece({ piece }: { piece: Subject }) {
  const { t, language } = useLanguage();
  const id = savedKey(piece);
  const saved = useWishlist(state => state.ids.includes(id));
  const toggle = useWishlist(state => state.toggle);
  return (
    <button className="studio-save" type="button" aria-pressed={saved}
      aria-label={t("v4.nav.wishlist") + " · " + piece.name[language]} onClick={() => toggle(id)}>
      <Heart size={18} fill={saved ? "currentColor" : "none"} strokeWidth={1.7} aria-hidden />
    </button>
  );
}
