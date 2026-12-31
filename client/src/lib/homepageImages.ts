import type { HomepageImageSlot } from "../../../shared/homepageMedia";

/** Bundled originals are only a fallback until their R2 replacement is published. */
export const DEFAULT_HOMEPAGE_IMAGES: Record<HomepageImageSlot, string> = {
  siteLogo: "/brand/seal-spruce.webp",
  hero: "/heroes/veidoli-desktop-1902.webp",
  storyHeritage: "/photos/photo-i01.webp",
  storyMakers: "/photos/piece-10.webp",
  storyLegacy: "/photos/photo-g06.webp",
  storyPhilosophy: "/photos/piece-02.webp",
  materials: "/photos/photo-g05.webp",
  craftsmanship: "/photos/photo-i03.webp",
  shopFeature: "/photos/piece-04.webp",
  galleryFeature: "",
  journalFeature: "",
  careFeature: "/editorial/care.webp",
  journalStory: "",
  familyFeature: "/heroes/trosheen-hero-desktop-04-1920.jpg",
};
