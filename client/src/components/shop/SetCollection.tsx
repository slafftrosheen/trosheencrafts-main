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
import { editionPieces, matchesPiece } from "./pieceSearch";
import { studioAsset } from "./lampPreviews";
import { workshopPhotos } from "./workshopPhotos";

export function useStudio() {
  return useQuery<Studio>({
    queryKey: ["setStudio"],
    queryFn: () => apiClient.get("/constructor-options"),
    staleTime: 60000,
    retry: 1,
  });
}
export function SetFeature({ shop = false }: { shop?: boolean }) {
  const { data: s } = useStudio(),
    { language: l } = useLanguage(),
    t = useSetText();
  const [slide, show] = useState(shop ? 0 : 1);
  if (!s?.enabled || !s.promote) return null;
  const n = s.presets.length,
    preset = s.presets[slide % n],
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
    <section className={"ts-feature wrap " + (shop ? "ts-shop" : "")}>
      <div className="ts-hero">
        <div>
          <p className="ts-label">Trosheen &nbsp; / &nbsp; Baltic Relief</p>
          <h2>{s.title[l]}</h2>
          <p>{s.intro[l]}</p>
          <Link className="btn" href={url}>
            {t("build")} <ArrowUpRight size={19} />
          </Link>
        </div>
        <figure>
          <Link href={url}>
            <img key={preset.id} src={studioAsset(preset.image)} loading={shop ? "eager" : "lazy"} alt={preset.name[l]} />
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

export function StudioCard({ piece, compact = false }: { piece: Piece; compact?: boolean }) {
  const { language } = useLanguage();
  const t = useSetText();
  const [name, ...description] = piece.name[language].split(" · ");
  return (
    <Link className="studio-card" href={"/constructor?piece=" + encodeURIComponent(piece.id)}>
      <div className="studio-card__plate">
        <img src={studioAsset(piece.image)} loading="lazy" decoding="async" alt="" width="900" height="720" />
        <span className="studio-card__mode"><Box size={15} strokeWidth={1.6} aria-hidden /> 3D</span>
      </div>
      <div className="studio-card__title"><h3>{name}</h3><ArrowUpRight size={19} strokeWidth={1.6} aria-hidden /></div>
      {description.length > 0 && <span>{description.join(" · ")}</span>}
      {!compact && !description.length && <span>{piece.detail[language]}</span>}
      {!compact && <small>{piece.preview ? t("preview") : "€" + (piece.cents / 100).toFixed(2)}</small>}
    </Link>
  );
}

export function VeidoliFeature() {
  const { data: s } = useStudio();
  const t = useSetText();
  const [viewport, carousel] = useEmblaCarousel({
    align: "start", loop: true,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const pieces = s?.enabled && s.promote ? editionPieces(s.pieces, "Veidoli") : [];
  if (!pieces.length) return null;
  return (
    <section className="edition wrap" aria-labelledby="edition-title">
      <div className="edition__header">
        <div>
          <p className="eyebrow">{t("collection")}</p>
          <h2 id="edition-title">Veidoli</h2>
        </div>
        <Link className="quiet-link" href="/shop?collection=Veidoli">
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
              <StudioCard piece={piece} compact />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SetShelf({
  term = "",
  saved = false,
  onlySets = false,
  candles = false,
  collection,
  sort = "featured",
}: {
  term?: string;
  saved?: boolean;
  onlySets?: boolean;
  candles?: boolean;
  collection?: string;
  sort?: string;
}) {
  const { data: s } = useStudio(),
    { language: l } = useLanguage(),
    t = useSetText();
  if (!s?.enabled || saved) return null;
  const q = term.trim().toLowerCase();
  const collections = collection || candles ? [] : s.presets.filter((k) => matchesCollection(k, term));
  const source = collection ? editionPieces(s.pieces, collection) : s.pieces;
  // The edition heading already explains when the whole collection is for viewing.
  const viewingOnly = !!collection && source.every(p => p.preview);
  const found = source.filter((p) =>
    p.active && (!candles || p.candle) && matchesPiece(p, q, l, t(p.group)),
  );
  if (candles && sort === "featured")
    found.sort((a, b) => workshopPhotos(b).length - workshopPhotos(a).length);
  if (sort === "price-asc" || sort === "price-desc")
    found.sort((a, b) => (a.cents - b.cents) * (sort === "price-asc" ? 1 : -1));
  if (sort === "newest") found.sort((a, b) => parseInt(b.id) - parseInt(a.id));
  if (!onlySets && !candles && !q) return null;
  return (
    <section className="ts-shelf">
      {collections.length > 0 && (
        <div className="ts-stories ts-shop-sets">
          <h2>{t("studio")}</h2>
          <div>
            {collections.map((preset) => (
              <Link key={preset.id} href={"/constructor?set=" + preset.id}>
                <img loading="lazy" src={studioAsset(preset.image)} alt="" />
                <strong>{preset.name[l]} <ArrowUpRight size={20} /></strong>
                <span>{presetSummary(s, preset, l)}</span>
              </Link>
            ))}
          </div>
          {found.length > 0 && <h2>{t("pieces")}</h2>}
        </div>
      )}
      {!!found.length && <div className="studio-grid">
        {found.map((p) => <StudioCard key={p.id} piece={p} compact={viewingOnly} />)}
      </div>}
      {!found.length && !collections.length && onlySets && <p role="status">{t("none")}</p>}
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
    " · €" +
    (cents / 100).toFixed(2)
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
            <img loading="lazy" src={studioAsset(k.image)} alt="" />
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
  const items = s?.zeroPrices ? cart.items.map((item) => ({
    ...item,
    price: 0,
    set: item.set && s.enabled ? { ...item.set, cents: 0, revision: s.revision } : item.set,
  })) : cart.items;
  const basketCopy = (item: CartItem) => {
    const stale = typeof item.id === "string"
      ? !item.set || !s?.enabled || !quote(s, item.set)
      : item.price === 0 && !s?.zeroPrices;
    if (!s?.enabled || stale || !item.set) return { name: item.name, details: item.variant, stale };
    const { lines, note } = item.set;
    return {
      name: "Trosheen · " + t("nav") + " / " + lines.length,
      details:
        describeSet(s, lines, l) + (note ? "\n✎ " + note : ""),
      stale,
    };
  };
  const totalPrice = items.reduce((total, item) => total + item.price * item.quantity, 0);
  return { ...cart, items, totalPrice, basketCopy };
}
