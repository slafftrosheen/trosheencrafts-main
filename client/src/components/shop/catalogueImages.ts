import type { Studio } from "../../../../shared/setStudio";
import { originalExample, type Subject } from "./atelier";
import { studioAsset } from "./lampPreviews";

// Only these original, empty casts have a photograph in the home features.
export const featuredPieces = ["76_Plivurs", "82_Skaviens", "69_Adijums", "73_Pumpurs", "81_Domas", "74_Miers"];
export const featuredSets = ["valentine", "dusk", "river"];

// Smaller copies of the transparent catalogue renders are made at build time.
export function smallThumbnail(image: string) {
  if (/^\/sets\/[\w-]+\.webp$/.test(image) && !/(?:_lit|\/mineral|\/swatch)\.webp$/.test(image))
    return image.replace("/sets/", "/sets/small/");
}

export function editorialPhotoOf(subject: Subject) {
  if (subject.display?.editorial !== undefined) return subject.display.editorial ?? undefined;
  if ("model" in subject) {
    if (!featuredPieces.includes(subject.id) || subject.collection !== "Veidoli" || !originalExample(subject)) return;
  } else if (!featuredSets.includes(subject.id)) return;
  if (subject.image !== "/sets/" + subject.id + ".webp") return;
  return "/editorial/" + subject.id;
}

// Persisted baskets may still point at an old styled photo. Resolve the
// catalogue ID even when the file name differs, e.g. Apskāviens / Vēstule.
export function basketImage(image: string | undefined, studio?: Studio) {
  if (!image) return;
  const old = /^\/atelier\/([\w-]+?)(?:-sm)?\.webp$/.exec(image);
  if (!old) return studioAsset(image);
  const item = studio?.pieces.find(p => p.id === old[1]) ?? studio?.presets.find(p => p.id === old[1]);
  return item && studioAsset(item.image);
}
