import { useEffect, useMemo } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { SEASONS, applySeason, currentSeason } from "@/lib/seasons";
import { Lottie } from "./Lottie";
import { Ornament } from "./Ornament";

/** Thin spruce ribbon above the header: this month's courtyard line. */
export function SeasonRibbon() {
  const { language } = useLanguage();
  const season = useMemo(() => currentSeason(), []);

  useEffect(() => {
    applySeason(season);
  }, [season]);

  const info = SEASONS[season];
  const line = info.line[language];

  return (
    <div className="season-ribbon">
      <Ornament name="auseklis" size="sm" />
      <span>{line}</span>
      <Ornament name="auseklis" size="sm" />
    </div>
  );
}

/** Ambient season Lottie overlay (hero and dark banner sections). */
export function SeasonAmbient({ className }: { className?: string }) {
  const season = useMemo(() => currentSeason(), []);
  return (
    <Lottie
      file={SEASONS[season].lottie}
      mode="ambient"
      cover
      className={className ?? "hero__ambient"}
    />
  );
}
