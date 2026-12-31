import { editionPieces, matchesPiece } from "@/components/shop/pieceSearch";
import { matchesCollection, SetShelf, useStudio } from "@/components/shop/SetCollection";
import { savedKey } from "@/components/shop/SavePiece";
import { groups } from "../../../shared/setStudio";
import { useSetText } from "@/lib/setCopy";
import { useEffect, useMemo } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowUpRight, ChevronDown, Heart, Search, X } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { localizedText } from "@/lib/localizedContent";
import { useWishlist } from "@/lib/wishlist";
import { useProducts, type Product } from "@/hooks/useApi";
import { Lottie } from "@/components/brand/Lottie";
import { ProductCardV4, productTitle } from "@/components/brand/ProductCardV4";

const departments = [
  { id: "candles", title: "v4.cat1.title", match: (p: Product) => /candle|svec/i.test(p.category || "") },
  { id: "decor", title: "v4.cat2.title", match: (p: Product) => /design|dizain/i.test(p.category || "") },
  { id: "garden", title: "v4.cat3.title", match: (p: Product) => /garden|dārz|darz/i.test(p.category || "") },
];

// Start with distinct uses, keeping the workshop order within each department.
const highlights = ["34_Kolonna_Classic", "14_Vilnis_Classic", "42_Sils_Gift", "26_Lilija_Classic",
  "82_Skaviens", "01_Kokle_Classic", "46_Sirds_Gift", "39_Rita_Classic",
  "30_Ovala_Classic", "76_Plivurs", "13_Gadi_Classic", "05_Asns_Modern"];
const rank = (id: string) => {
  const pos = highlights.indexOf(id);
  return pos < 0 ? highlights.length : pos;
};

export default function ShopPage() {
  const { t, language } = useLanguage();
  const [, go] = useLocation();
  const query = useSearch();
  const url = useMemo(() => new URL("/shop?" + query, window.location.origin), [query]);
  const { data: config, isLoading: loadingStudio, isError: studioError, refetch: retryStudio } = useStudio();
  const studio = config?.enabled ? config : undefined;
  const st = useSetText();
  const { data: products, isLoading, isError, refetch } = useProducts();
  const wished = useWishlist(state => state.ids);
  const published = useMemo(() => (products || []).filter(p => p.published), [products]);

  const view = url.searchParams.get("view");
  const savedOnly = url.searchParams.get("view") === "saved";
  const active = studio?.pieces.filter(p => p.active) ?? [];
  const editions = Array.from(new Set(active.flatMap(p => p.collection ? [p.collection] : [])));
  const requested = url.searchParams.get("collection")?.toLowerCase();
  const collection = !savedOnly && editions.find(name => name.toLowerCase() === requested) || undefined;
  const category = !savedOnly && !collection ? url.searchParams.get("category") ?? "" : "";
  const setsOnly = !!studio && category === "sets";
  const piecesOnly = !!studio && category === "pieces";
  const department = departments.find(d => d.id === category);
  const candles = department?.id === "candles";
  const all = !department && !collection && !setsOnly && !piecesOnly && !savedOnly;
  const order = url.searchParams.get("sort");
  const prices = !config?.zeroPrices && !setsOnly;
  const sort = order === "newest" || (prices && (order === "price-asc" || order === "price-desc")) ? order : "featured";
  const search = url.searchParams.get("q") || "";
  const focus = url.searchParams.get("focus");

  useEffect(() => {
    if (view === "custom") go("/constructor", { replace: true });
    if (focus !== "search") return;
    const frame = requestAnimationFrame(() => document.getElementById("shop-search")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [view, focus, go]);

  // The URL is the single source of truth. Back from a piece restores the
  // same shelf, order and query, without a new history entry for each letter.
  function update(filters: Record<string, string>, replace = false) {
    const next = new URL(url);
    next.searchParams.delete("focus");
    for (const [key, value] of Object.entries(filters)) {
      if (value) next.searchParams.set(key, value);
      else next.searchParams.delete(key);
    }
    if (next.href !== url.href) go(next.pathname + next.search, { replace });
  }

  function browse(category = "", collection = "", view = "") {
    update({ category, collection, view, use: "", available: "" });
  }

  const showPieces = !!studio && !setsOnly && (!department || candles);
  const candidates = !showPieces ? [] : collection ? editionPieces(active, collection, studio?.presentation?.catalogueOrder)
    : active.filter(p => (!candles || p.candle) && (!savedOnly || wished.includes(savedKey(p))));
  const canOrder = candidates.some(p => !p.preview) && candidates.some(p => p.preview);
  const orderable = canOrder && url.searchParams.get("available") === "1";
  const categories = groups.filter(group => candidates.some(p => p.group === group));
  const group = categories.find(g => g === url.searchParams.get("use"));
  const pieces = candidates.filter(p => (!orderable || !p.preview) && (!group || p.group === group)
    && matchesPiece(p, search, language, st(p.group)));

  if (sort === "price-asc" || sort === "price-desc")
    pieces.sort((a, b) => Number(a.preview) - Number(b.preview) || (a.cents - b.cents) * (sort === "price-asc" ? 1 : -1));
  else if (sort === "newest") pieces.sort((a, b) => parseInt(b.id) - parseInt(a.id));
  else if (!collection) {
    const priority = (p: typeof pieces[number]) => p.display?.rank ??
      (studio?.presentation?.catalogueOrder || group || search.trim() ? 2000 : 1000 + rank(p.id));
    pieces.sort((a, b) => priority(a) - priority(b));
  }

  const includeSets = setsOnly || (!group && (savedOnly || (all && !!search.trim())));
  const presets = includeSets && studio ? studio.presets.filter(k =>
    (!savedOnly || wished.includes(savedKey(k))) && matchesCollection(k, search)) : [];
  presets.sort((a,b) => (a.display?.rank ?? 1000) - (b.display?.rank ?? 1000));
  const showPublished = !setsOnly && !piecesOnly && !collection && !group;
  const visible = useMemo(() => {
    if (!showPublished) return [];
    const term = search.trim().toLocaleLowerCase();
    return published
      .filter(product => !savedOnly || wished.includes(product.id))
      .filter(product => !department || department.match(product))
      .filter(product => {
        if (!term) return true;
        const description = localizedText(
          typeof product.description === "string" ? product.description : "",
          product.descriptionTranslations ||
            (typeof product.description === "object" ? product.description : undefined),
          language,
        );
        return (productTitle(product, language) + " " + description + " " + (product.category || ""))
          .toLocaleLowerCase().includes(term);
      })
      .sort((a, b) => {
        if (sort === "price-asc") return Number(a.price) - Number(b.price);
        if (sort === "price-desc") return Number(b.price) - Number(a.price);
        if (sort === "newest") return Date.parse(b.createdAt) - Date.parse(a.createdAt);
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || Date.parse(b.createdAt) - Date.parse(a.createdAt);
      });
  }, [published, department, sort, search, language, savedOnly, wished, showPublished]);

  const previewOnly = !!collection && candidates.every(p => p.preview);
  const count = visible.length + pieces.length + presets.length;
  const busy = (isLoading && showPublished) || loadingStudio;
  const failed = (isError && showPublished) || studioError;
  const filtered = !!(search.trim() || orderable || group);
  const savedCount = published.filter(p => wished.includes(p.id)).length +
    [...active, ...(studio?.presets ?? [])].filter(p => wished.includes(savedKey(p))).length;
  return (
    <div className="workshop-shop">
      <section className="ts-shop-intro">
        <div className="wrap">
          <div>
            <h1>{collection || (savedOnly ? t("v4.shop.saved") : setsOnly ? st("studio") : <>
              <span className="shop-title">{t("v4.shop.title")}</span>
              <span className="shop-title-short">{t("v4.nav.shop")}</span>
            </>)}</h1>
          </div>
          {studio && !savedOnly && <div className="shop-studio-intro" data-preview={previewOnly}>
            <p>{st(previewOnly ? "previewInfo" : "shopIntro")}</p>
            <Link href="/constructor" className="quiet-link">{st("build")} <ArrowUpRight size={17} aria-hidden /></Link>
          </div>}
        </div>
      </section>
      <section className="section shop-catalogue">
        <div className="wrap">
          <div className="toolbar shop-filters">
            <div className="chips" role="group" aria-label={t("v4.shop.eyebrow")}>
              <button type="button" className="chip" aria-pressed={all || (piecesOnly && !published.length)}
                onClick={() => browse()}>{studio && !published.length ? st("pieces") : t("v4.shop.filter.all")}</button>
              {!!studio && published.length > 0 && (
                <button type="button" className="chip" aria-pressed={piecesOnly} onClick={() => browse("pieces")}>
                  {st("pieces")} <span>{active.length}</span>
                </button>
              )}
              {!!studio?.presets.length && (
                <button type="button" className="chip" aria-pressed={setsOnly} onClick={() => browse("sets")}>
                  {st("shopSets")} <span>{studio.presets.length}</span>
                </button>
              )}
              {departments.filter(d => published.some(d.match) || (d.id === "candles" && active.some(p => p.candle))).map(d => (
                <button type="button" key={d.id} className="chip" aria-pressed={category === d.id}
                  onClick={() => browse(d.id)}>{d.id === "candles" ? st("candlesShort") : t(d.title)}</button>
              ))}
              {editions.map(name => (
                <button key={name} type="button" className="chip" aria-pressed={collection === name}
                  onClick={() => browse("", name)}>
                  {name} <span>{active.filter(p => p.collection === name).length}</span>
                </button>
              ))}
              <button type="button" className="chip chip-saved" aria-pressed={savedOnly} aria-label={t("v4.shop.saved")}
                onClick={() => browse("", "", savedOnly ? "" : "saved")}>
                <Heart size={15} strokeWidth={1.7} aria-hidden /> <span className="shop-saved-label">{t("v4.shop.saved")}</span>
                {savedCount > 0 && <span>{savedCount}</span>}
              </button>
            </div>
            <div className="shop-query">
              <div className="shop-query-field">
                <Search size={17} strokeWidth={1.7} aria-hidden />
                <label className="sr-only" htmlFor="shop-search">{t("v4.nav.search")}</label>
                <input id="shop-search" className="input" type="search" value={search}
                  onChange={event => update({ q: event.target.value }, true)} placeholder={t("v4.nav.search")} />
                {search && <button aria-label={st("clearSearch")} type="button" onClick={() => {
                  update({ q: "" }, true);
                  document.getElementById("shop-search")?.focus();
                }}><X size={17} /></button>}
              </div>
              {!setsOnly && <div>
                <label className="sr-only" htmlFor="sort">{t("v4.shop.sort")}</label>
                <select id="sort" className="select" value={sort}
                  onChange={e => update({ sort: e.target.value === "featured" ? "" : e.target.value }, true)}>
                  <option value="featured">{t("v4.shop.sort.featured")}</option>
                  <option value="newest">{t("v4.shop.sort.newest")}</option>
                  {prices && <>
                    <option value="price-asc">{t("v4.shop.sort.asc")}</option>
                    <option value="price-desc">{t("v4.shop.sort.desc")}</option>
                  </>}
                </select>
                <ChevronDown size={16} aria-hidden />
              </div>}
            </div>
          </div>
          <div className="shop-refine">
            {categories.length > 1 && <div className="shop-uses" role="group" aria-label={st("chooseUse")}>
              <button type="button" aria-pressed={!group} onClick={() => update({ use: "" })}>{st("allUses")}</button>
              {categories.map(g => <button type="button" key={g} aria-pressed={group === g}
                onClick={() => update({ use: g === group ? "" : g })}>{st(g)}</button>)}
            </div>}
            {categories.length > 1 && <div className="shop-use-select">
              <select aria-label={st("chooseUse")} value={group || ""} onChange={event => update({ use: event.target.value })}>
                <option value="">{st("allUses")}</option>
                {categories.map(g => <option value={g} key={g}>{st(g)}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden />
            </div>}
            {canOrder && <label className="shop-available">
              <input type="checkbox" checked={orderable}
                onChange={event => update({ available: event.target.checked ? "1" : "" })} />
              {st("orderable")}
            </label>}
            {!busy && <span className="shop-count" role="status"><span>{t("v4.gallery.shown")} </span>{count}</span>}
          </div>
          {failed && <div className="empty" role="alert">
            <h3>{t("v4.shop.error.title")}</h3>
            <p>{t("v4.shop.error.desc")}</p>
            <button className="btn" type="button" onClick={() => {
              if (studioError) void retryStudio();
              if (isError) void refetch();
            }}>{t("v4.shop.retry")}</button>
          </div>}
          {!!visible.length && <div className="grid grid-4">
            {visible.map((product, index) => (
              <ProductCardV4 key={product.id} product={product} delay={(index % 4) * 90} />
            ))}
          </div>}
          {studio && <SetShelf s={studio} pieces={pieces} presets={presets} compact={previewOnly} />}
          {!count && busy && <div className="empty" role="status">
            <Lottie file="trosheen-28-loader-seal.json" mode="loop" className="empty__art" />
            <p className="note">{t("v4.shop.loading")}</p>
          </div>}
          {!count && !busy && !failed && (
            <div className="empty">
              <Lottie file="trosheen-11-empty-shop-plant.json" mode="view" className="empty__art" />
              <h3>{filtered ? t("v4.shop.noResults") : savedOnly ? t("v4.shop.savedEmpty") : t("v4.shop.empty.title")}</h3>
              <p>{filtered ? t("v4.shop.noResultsDesc") : savedOnly ? t("v4.shop.savedEmptyDesc") : t("v4.shop.empty.desc")}</p>
              <div className="btn-row" style={{ justifyContent: "center" }}>
                {published.length || studio ? (
                  <button className="btn" type="button" onClick={() => filtered
                    ? update({ q: "", use: "", available: "" })
                    : browse()}>
                    {filtered ? st("resetFilters") : t("v4.shop.filter.all")}
                  </button>
                ) : (
                  <>
                    <Link className="btn" href="/contact">{t("v4.shop.empty.cta1")}</Link>
                    <Link className="btn btn--ghost" href="/#nl">{t("v4.shop.empty.cta2")}</Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
