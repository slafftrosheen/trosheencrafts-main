import { useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, ArrowRight, ChevronLeft, ChevronRight, Box } from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import { useLanguage } from "@/lib/LanguageContext";
import { useSetText } from "@/lib/setCopy";
import { useCartStore, type CartItem } from "@/lib/stores/cartStore";
import { resolveLine, describeSet, quote, type Piece, type Studio } from "../../../../shared/setStudio";
import "./sets.css";
import { editionPieces } from "./pieceSearch";
import { pieceSubtitle } from "./atelier";
import { basketImage, editorialPhotoOf } from "./catalogueImages";
import { EditorialPhoto, ModelThumbnail } from "./ProductImage";
import { SavePiece } from "./SavePiece";

export function useStudio() {
  return useQuery<Studio>({
    queryKey: ["setStudio"],
    queryFn: () => apiClient.get("/constructor-options"),
    staleTime: 60000,
    retry: 1,
  });
}
export function SetFeature() {
  const { data: s } = useStudio(),
    { language: l } = useLanguage(),
    t = useSetText();
  const [slide, show] = useState(0);
  if (!s?.enabled || !s.promote) return null;
  const features = s.presets.filter(editorialPhotoOf).sort((a,b) => (a.display?.rank ?? 1000) - (b.display?.rank ?? 1000));
  const presets = features.length ? features : s.presets;
  const n = presets.length,
    preset = n ? presets[slide % n] : undefined,
    url = "/constructor" + (preset ? "?set=" + preset.id : "");
  if (!preset)
    return (
      <div className="wrap">
        <Link className="btn" href={url}>
          {s.title[l]} <ArrowRight />
        </Link>
      </div>
    );
  return (
    <section className="ts-feature wrap">
      <div className="ts-hero">
        <div>
          <p className="ts-label">Trosheen &nbsp; / &nbsp; {t("family")}</p>
          <h2>{s.title[l]}</h2>
          <p>{s.intro[l]}</p>
          <Link className="btn" href={url}>
            {t("build")} <ArrowUpRight size={19} />
          </Link>
        </div>
        <figure>
          <Link href={url}>
            <EditorialPhoto key={preset.id} subject={preset} alt={preset.name[l]}
              sizes="(max-width: 740px) 96vw, (max-width: 1350px) 52vw, 760px" />
          </Link>
          <figcaption>
            <span>
              {String((slide % n) + 1).padStart(2, "0")} &nbsp; / &nbsp; {preset.name[l]}
            </span>
            {n > 1 && (
              <div>
                <button aria-label={t("previous")} onClick={() => show((slide + n - 1) % n)}>
                  <ChevronLeft />
                </button>
                <button aria-label={t("next")} onClick={() => show((slide + 1) % n)}>
                  <ChevronRight />
                </button>
              </div>
            )}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
function normalized(value: string) {
  return value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function matchesCollection(preset: Studio["presets"][number], term: string) {
  return normalized([preset.id, ...Object.values(preset.name)].join(" ")).includes(normalized(term));
}

export function StudioCard({ piece, compact = false, eager = false, onRequest = false, editorial = false, presentation }: {
  piece: Piece; compact?: boolean; eager?: boolean; onRequest?: boolean; editorial?: boolean;
  presentation?: Studio["presentation"];
}) {
  const { language } = useLanguage();
  const t = useSetText();
  const [name] = piece.name[language].split(" · ");
  const ground = piece.display?.backdrop || presentation?.cardBackdrop;
  const scale = presentation?.thumbnailScale;
  return (
    <article className="studio-entry">
      <Link className="studio-card" href={"/constructor?piece=" + encodeURIComponent(piece.id)}>
        <div className="studio-card__plate" style={!editorial ? {
          background: ground,
          ...(scale ? { "--cast-scale": scale / 100 } : {}),
        } : undefined}>
          {editorial ? <EditorialPhoto subject={piece} /> : (
            <ModelThumbnail subject={piece} eager={eager} sizes="(max-width: 700px) 44vw, (max-width: 1020px) 30vw, 320px" />
          )}
          <span className="studio-card__mode"><Box size={14} strokeWidth={1.6} aria-hidden /> 3D</span>
        </div>
        <div className="studio-card__title"><h3>{name}</h3><ArrowUpRight size={19} strokeWidth={1.6} aria-hidden /></div>
        <span>{pieceSubtitle(piece, language)}</span>
        {!compact && <small>
          {piece.preview ? t("preview") : onRequest ? t("onRequest") : "€" + (piece.cents / 100).toFixed(2)}
          {presentation?.showDimensions !== false && <span className="studio-size">{piece.size.map(Math.round).join(" × ")} mm</span>}
        </small>}
      </Link>
      <SavePiece piece={piece} />
    </article>
  );
}

export function VeidoliFeature() {
  const { data: s } = useStudio();
  const t = useSetText();
  const [viewport, carousel] = useEmblaCarousel({
    align: "start", loop: true,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const collection = s?.presentation?.featuredCollection || "Veidoli";
  const pieces = s?.enabled && s.promote ? editionPieces(s.pieces, collection, s.presentation?.catalogueOrder).filter(editorialPhotoOf) : [];
  if (!pieces.length) return null;
  return (
    <section className="edition wrap" aria-labelledby="edition-title">
      <div className="edition__header">
        <div>
          <p className="eyebrow">{t("collection")}</p>
          <h2 id="edition-title">{collection}</h2>
        </div>
        <Link className="quiet-link" href={"/shop?collection=" + encodeURIComponent(collection)}>
          {t("seeCollection")} <ArrowUpRight size={18} aria-hidden />
        </Link>
        {pieces.length > 1 && <div className="edition__turn" data-count={Math.min(5, pieces.length)}>
          <button type="button" aria-label={t("previous")} onClick={() => carousel?.scrollPrev()}><ArrowLeft size={18} /></button>
          <button type="button" aria-label={t("next")} onClick={() => carousel?.scrollNext()}><ArrowRight size={18} /></button>
        </div>}
      </div>
      <div className="edition__window" ref={viewport}>
        <div className="edition__rail">
          {pieces.map(piece => (
            <div className="edition__slide" key={piece.id}>
              <StudioCard piece={piece} compact editorial />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SetShelf({ s, pieces, presets, compact }: {
  s: Studio; pieces: Piece[]; presets: Studio["presets"]; compact?: boolean;
}) {
  const { language: l } = useLanguage();
  const t = useSetText();
  if (!s.enabled || (!pieces.length && !presets.length)) return null;
  return (
    <section className="ts-shelf">
      {presets.length > 0 && (
        <div className="ts-stories ts-shop-sets">
          {pieces.length > 0 && <h2>{t("studio")}</h2>}
          <div>
            {presets.map((preset, i) => (
              <article className="studio-entry" key={preset.id}>
                <Link href={"/constructor?set=" + preset.id}>
                  <ModelThumbnail subject={preset} eager={i < 3} sizes="(max-width: 740px) 91vw, 450px" backdrop={preset.display?.backdrop || s.presentation?.cardBackdrop} />
                  <strong>{preset.name[l]} <ArrowUpRight size={20} /></strong>
                  <span>{presetSummary(s, preset, l)}</span>
                </Link>
                <SavePiece piece={preset} />
              </article>
            ))}
          </div>
          {pieces.length > 0 && <h2>{t("pieces")}</h2>}
        </div>
      )}
      {!!pieces.length && <div className="studio-grid">
        {pieces.map((p, i) => <StudioCard key={p.id} piece={p} compact={compact} eager={i < 4} onRequest={!!s.zeroPrices} presentation={s.presentation} />)}
      </div>}
    </section>
  );
}
function presetSummary(s: Studio, preset: Studio["presets"][number], language: keyof Studio["title"]) {
  const counts = new Map<string, number>();
  let cents = 0;
  for (const line of preset.lines) {
    const row = resolveLine(s, line);
    if (!row) continue;
    const name = row.p.name[language].split(" · ")[0];
    counts.set(name, (counts.get(name) || 0) + 1);
    cents += row.cents;
  }
  return (
    Array.from(counts, ([name, n]) => (n === 1 ? name : n + " × " + name)).join(" / ") +
    (s.zeroPrices ? "" : " · €" + (cents / 100).toFixed(2))
  );
}
export function SetStories({ s, pick }: { s: Studio; pick: (i: number) => void }) {
  const { language: l } = useLanguage(),
    t = useSetText();
  if (!s.presets.length) return null;
  return (
    <section className="ts-stories">
      <h2>{t("studio")}</h2>
      <div>
        {s.presets.map((k, i) => (
          <button onClick={() => pick(i)} key={k.id}>
            <ModelThumbnail subject={k} sizes="(max-width: 740px) 76vw, 450px" backdrop={k.display?.backdrop} />
            <strong>
              {k.name[l]} <ArrowUpRight size={20} />
            </strong>
            <span>{presetSummary(s, k, l)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function useStorefrontCart() {
  const cart = useCartStore();
  const { data: s } = useStudio(),
    { language: l } = useLanguage(),
    t = useSetText();
  // Reprice previously saved baskets without overwriting their original selections.
  const items = cart.items.map(item => {
    const image = item.set ? basketImage(item.image, s) : item.image;
    if (!s?.zeroPrices) return image === item.image ? item : { ...item, image };
    return {
      ...item, image, price: 0,
      set: item.set && s.enabled ? { ...item.set, cents: 0, revision: s.revision } : item.set,
    };
  });
  const basketCopy = (item: CartItem) => {
    const stale = typeof item.id === "string"
      ? !item.set || !s?.enabled || !quote(s, item.set)
      : item.price === 0 && !s?.zeroPrices;
    if (!s?.enabled || stale || !item.set) return { name: item.name, details: item.variant, stale };
    const { lines, note } = item.set;
    return {
      name: lines.length === 1 ? resolveLine(s, lines[0])!.p.name[l] : "Trosheen · " + t("nav") + " / " + lines.length,
      details:
        describeSet(s, lines, l) + (note ? "\n✎ " + note : ""),
      stale,
    };
  };
  const totalPrice = items.reduce((total, item) => total + item.price * item.quantity, 0);
  return { ...cart, items, totalPrice, basketCopy };
}
