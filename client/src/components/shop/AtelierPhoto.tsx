import { useState } from "react";
import { photographOf, type Subject } from "./atelier";
import { studioAsset } from "./lampPreviews";

type PhotoProps = {
  subject: Subject;
  alt?: string;
  sizes?: string;
  eager?: boolean;
  className?: string;
};

export function AtelierPhoto({ subject, alt = "", sizes, eager, className }: PhotoProps) {
  const [unavailable, setUnavailable] = useState<string>();
  const path = photographOf(subject);
  const piece = "model" in subject;
  const src = path && path !== unavailable ? path : undefined;
  const small = piece ? 460 : 660, large = piece ? 920 : 1380;
  return (
    <img alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={className}
      data-atelier={src ? "true" : undefined}
      width={large} height={piece ? large : 920}
      src={src ? src + ".webp" : studioAsset(subject.image)}
      srcSet={src ? src + "-sm.webp " + small + "w, " + src + ".webp " + large + "w" : undefined}
      sizes={src ? sizes ?? "(max-width: 700px) 48vw, (max-width: 1000px) 33vw, 320px" : undefined}
      onError={src ? () => setUnavailable(src) : undefined}
    />
  );
}
