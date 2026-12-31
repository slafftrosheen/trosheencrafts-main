import { useHomepageImages } from "@/hooks/useHomepageImages";
import { useState } from "react";
import type { Subject } from "./atelier";
import { editorialPhotoOf, smallThumbnail } from "./catalogueImages";
import { studioAsset } from "./lampPreviews";

type ProductImageProps = {
  subject: Subject;
  alt?: string;
  eager?: boolean;
};

export function ModelThumbnail({ subject, alt = "", eager, sizes, backdrop }: ProductImageProps & { sizes?: string; backdrop?: string }) {
  const src = studioAsset(subject.image);
  const small = import.meta.env.PROD && sizes && smallThumbnail(subject.image);
  return (
    <img alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" src={src} style={backdrop ? { background: backdrop } : undefined}
      sizes={small ? sizes : undefined} srcSet={small ? studioAsset(small) + " 450w, " + src + " 900w" : undefined}
      onError={small ? event => event.currentTarget.removeAttribute("srcset") : undefined} />
  );
}

export function StillLife({ name }: { name: "care" | "river" }) {
  const { data } = useHomepageImages();
  const custom = data?.[name === "care" ? "careFeature" : "journalStory"];
  if (custom) return <img alt="" data-editorial width={1380} height={920} decoding="async" src={custom} />;
  const src = "/editorial/" + name;
  return (
    <img alt="" data-editorial width={1380} height={920} decoding="async"
      src={src + ".webp"} srcSet={src + "-sm.webp 660w, " + src + ".webp 1380w"}
      sizes="(max-width: 760px) 90vw, (max-width: 1400px) 44vw, 680px" />
  );
}

export function EditorialPhoto({ subject, alt = "", sizes }: ProductImageProps & { sizes?: string }) {
  const [unavailable, setUnavailable] = useState<string>();
  const src = editorialPhotoOf(subject);
  if (!src || src === unavailable) return <ModelThumbnail subject={subject} alt={alt} />;
  const piece = "model" in subject;
  const small = piece ? 460 : 660, large = piece ? 920 : 1380;
  return (
    <img alt={alt} loading="lazy" decoding="async" data-editorial
      width={large} height={piece ? large : 920}
      src={subject.display?.editorial || src + ".webp"}
      srcSet={subject.display?.editorial ? undefined : src + "-sm.webp " + small + "w, " + src + ".webp " + large + "w"}
      sizes={sizes ?? "(max-width: 700px) 48vw, (max-width: 1000px) 33vw, 320px"}
      onError={() => setUnavailable(src)}
    />
  );
}
