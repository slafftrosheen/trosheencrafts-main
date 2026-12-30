import { matchesPiece } from "@/components/shop/pieceSearch";
import { matchesCollection, SetFeature, SetShelf, useStudio } from "@/components/shop/SetCollection";
import { useSetText } from "@/lib/setCopy";
import { useEffect, useMemo } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ChevronDown, Heart, Search } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { localizedText } from "@/lib/localizedContent";
import { useWishlist } from "@/lib/wishlist";
import { useProducts, type Product } from "@/hooks/useApi";
import { Lottie } from "@/components/brand/Lottie";
import { Ornament } from "@/components/brand/Ornament";
import { ProductCardV4, productTitle } from "@/components/brand/ProductCardV4";

type SortOrder = "featured" | "newest" | "price-asc" | "price-desc";

const COLLECTIONS = [
  { id: "", chip: "v4.shop.filter.all", match: () => true },
  { id: "candles", chip: "v4.cat1.title", match: (product: Product) => /candle|svec/i.test(product.category || "") },
  { id: "decor", chip: "v4.cat2.title", match: (product: Product) => /design|dizain/i.test(product.category || "") },
  { id: "garden", chip: "v4.cat3.title", match: (product: Product) => /garden|dārz|darz/i.test(product.category || "") },
];

export default function ShopPage() {
  const { t, language } = useLanguage();
  const [, go] = useLocation();
  const query = useSearch();
  const url = useMemo(() => new URL("/shop?" + query, window.location.origin), [query]);
  const { data: studio } = useStudio();
  const st = useSetText();
  const { data: products, isLoading, isError, refetch } = useProducts();
  const wishedIds = useWishlist((state) => state.ids);

  const savedOnly = url.searchParams.get("view") === "saved";
  const requested = savedOnly ? "" : url.searchParams.get("collection") || "";
  const editions = Array.from(new Set(studio?.pieces?.flatMap(p => p.active && p.collection ? [p.collection] : [])));
  const collection = studio?.enabled
    ? editions.find(name => name.toLowerCase() === requested.toLowerCase())
    : undefined;
  const category = savedOnly || requested ? null : url.searchParams.get("category");
  const chip = category === "pieces" && studio?.enabled
    ? -1 : Math.max(0, COLLECTIONS.findIndex(c => c.id === category));
  const order = url.searchParams.get("sort");
  const sort: SortOrder = order === "newest" || order === "price-asc" || order === "price-desc" ? order : "featured";
  const search = url.searchParams.get("q") || "";
  const focus = url.searchParams.get("focus");
  const view = url.searchParams.get("view");

  useEffect(() => {
    if (view === "custom") {
      go("/constructor", { replace: true });
    }
    if (focus !== "search") return;
    const frame = requestAnimationFrame(() => document.getElementById("shop-search")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [view, focus, go]);

  // Keep the search and sorting when a visitor comes back from a preview.
  function refine(key: "q" | "sort", value: string) {
    const next = new URL(url);
    if (value && !(key === "sort" && value === "featured")) next.searchParams.set(key, value);
    else next.searchParams.delete(key);
    go(next.pathname + next.search, { replace: true });
  }

  function chooseChip(index: number, { edition, saved, resetSearch }: {
    edition?: string; saved?: boolean; resetSearch?: boolean;
  } = {}) {
    const next = new URL(url);
    for (const key of ["view", "category", "collection", "focus"]) next.searchParams.delete(key);
    if (resetSearch) next.searchParams.delete("q");
    if (saved) next.searchParams.set("view", "saved");
    else if (edition) next.searchParams.set("collection", edition);
    else if (index) next.searchParams.set("category", index === -1 ? "pieces" : COLLECTIONS[index].id);
    if (next.href !== url.href) go(next.pathname + next.search);
  }

  const published = useMemo(() => (products || []).filter((product) => product.published), [products]);

  const visible = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    const matcher = COLLECTIONS[chip]?.match ?? (() => true);
    return published
      .filter((product) => !savedOnly || wishedIds.includes(product.id))
      .filter((product) => matcher(product))
      .filter((product) => {
        if (!term) return true;
        const description = localizedText(
          typeof product.description === "string" ? product.description : "",
          product.descriptionTranslations ||
            (typeof product.description === "object" ? product.description : undefined),
          language,
        );
        return (productTitle(product, language) + " " + description + " " + (product.category || ""))
          .toLocaleLowerCase()
          .includes(term);
      })
      .sort((a, b) => {
        if (sort === "price-asc") return Number(a.price) - Number(b.price);
        if (sort === "price-desc") return Number(b.price) - Number(a.price);
        if (sort === "newest") return Date.parse(b.createdAt) - Date.parse(a.createdAt);
        return (
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          Date.parse(b.createdAt) - Date.parse(a.createdAt)
        );
      });
  }, [published, chip, sort, search, language, savedOnly, wishedIds]);

  // Only show collection chips that actually match something in the catalogue.
  const chips = useMemo(
    () =>
      COLLECTIONS.map((entry, index) => ({ ...entry, index })).filter(
        (entry) => entry.index === 0 || published.some(entry.match) ||
          (entry.id === "candles" && studio?.enabled && studio.pieces.some(p => p.active && p.candle)),
      ),
    [published, studio],
  );
  const onlySets = !!studio?.enabled && !savedOnly && (!!collection || chip === -1 || (!published.length && !isLoading && chip <= 1));
  const includeStudio = !!studio?.enabled && !savedOnly && chip <= 1;
  const studioResults = includeStudio && studio && (
    onlySets ||
    ((chip === 1 || !!search.trim()) && (
      (chip !== 1 && studio.presets.some(preset => matchesCollection(preset, search))) ||
      studio.pieces.some(p => p.active && (chip !== 1 || p.candle) && matchesPiece(p, search, language, st(p.group)))
    ))
  );
  const showBuilder = !savedOnly && !collection && chip === 0 && !search.trim() && !url.searchParams.has("focus");

  return (
    <div className="workshop-shop">
      <section className="ts-shop-intro">
        <div className="wrap">
          <div>
            <p className="eyebrow">
              <Ornament name="jumis" size="sm" draw /> {t("v4.shop.eyebrow")}
            </p>
            <h1>{collection || (savedOnly ? t("v4.shop.saved") : t("v4.shop.title"))}</h1>
          </div>

          {!savedOnly && <p className="note">{st(collection && studio?.pieces.every(p => p.collection !== collection || p.preview)
            ? "previewInfo" : "manual")}</p>}
        </div>
      </section>

      <section className="section shop-catalogue">
        <div className="wrap">
          <div className="toolbar shop-filters">
            <div className="chips" role="group" aria-label={t("v4.shop.eyebrow")}>
              {chips.map((entry) => (
                <button
                  key={entry.chip}
                  className="chip"
                  aria-pressed={!savedOnly && !collection && chip === entry.index}
                  data-filter={entry.index}
                  onClick={() => chooseChip(entry.index)}
                >
                  {t(entry.chip)}
                </button>
              ))}
              {studio?.enabled && (
                <button
                  type="button"
                  className="chip"
                  aria-pressed={!collection && chip === -1}
                  onClick={() => chooseChip(-1)}
                >
                  {st("pieces")} <span>{studio.pieces.filter(p => p.active).length}</span>
                </button>
              )}
              {studio?.enabled && editions.map(name => (
                <button
                  key={name}
                  type="button"
                  className="chip"
                  aria-pressed={collection === name}
                  onClick={() => chooseChip(0, { edition: name })}
                >
                  {name} <span>{studio.pieces.filter(p => p.active && p.collection === name).length}</span>
                </button>
              ))}
              <button
                type="button"
                className="chip"
                aria-pressed={savedOnly}
                onClick={() => chooseChip(0, { saved: !savedOnly })}
              >
                <Heart size={15} strokeWidth={1.7} aria-hidden /> {t("v4.shop.saved")}
              </button>
            </div>
            <div className="shop-query">
              <div><Search size={17} strokeWidth={1.7} aria-hidden />
              <label className="sr-only" htmlFor="shop-search">
                {t("v4.nav.search")}
              </label>
              <input
                id="shop-search"
                className="input"
                type="search"
                value={search}
                onChange={(event) => refine("q", event.target.value)}
                placeholder={t("v4.nav.search")}
              />
              </div>
              <div>
              <label className="sr-only" htmlFor="sort">
                {t("v4.shop.sort")}
              </label>
              <select
                id="sort"
                className="select"
                value={sort}
                onChange={(event) => refine("sort", event.target.value)}
              >
                <option value="featured">{t("v4.shop.sort.featured")}</option>
                <option value="newest">{t("v4.shop.sort.newest")}</option>
                <option value="price-asc">{t("v4.shop.sort.asc")}</option>
                <option value="price-desc">{t("v4.shop.sort.desc")}</option>
              </select>
              <ChevronDown size={16} aria-hidden /></div>
            </div>
          </div>

          {showBuilder && <SetFeature shop />}
          {includeStudio && <SetShelf
            sort={sort}
            term={search}
            collection={collection}
            candles={chip === 1}
            onlySets={onlySets}
          />}
          {(collection || chip === -1) && studio?.enabled ? null : isLoading ? (
            <div className="empty" role="status">
              <Lottie file="trosheen-28-loader-seal.json" mode="loop" className="empty__art" />
              <p className="note" style={{ margin: 0 }}>
                {t("v4.shop.loading")}
              </p>
            </div>
          ) : isError ? (
            <div className="empty" role="alert">
              <Lottie file="trosheen-10-404-rolling-stone.json" mode="view" className="empty__art" />
              <h3>{t("v4.shop.error.title")}</h3>
              <p>{t("v4.shop.error.desc")}</p>
              <button className="btn" onClick={() => void refetch()}>
                {t("v4.shop.retry")}
              </button>
            </div>
          ) : visible.length ? (
            <div className="grid grid-4">
              {visible.map((product, index) => (
                <ProductCardV4 key={product.id} product={product} delay={(index % 4) * 90} />
              ))}
            </div>
          ) : studioResults ? null : (
            <>
              <div className="divider" aria-hidden="true">
                <Ornament name="auseklis" size="sm" draw />
              </div>
              <div className="empty" data-reveal>
                <Lottie file="trosheen-11-empty-shop-plant.json" mode="view" className="empty__art" />
                <h3>
                  {savedOnly
                    ? t("v4.shop.savedEmpty")
                    : published.length
                      ? t("v4.shop.noResults")
                      : t("v4.shop.empty.title")}
                </h3>
                <p>
                  {savedOnly
                    ? t("v4.shop.savedEmptyDesc")
                    : published.length
                      ? t("v4.shop.noResultsDesc")
                      : t("v4.shop.empty.desc")}
                </p>
                <div className="btn-row" style={{ justifyContent: "center" }}>
                  {published.length || studio?.enabled ? (
                    <button
                      className="btn"
                      onClick={() => chooseChip(0, { resetSearch: true })}
                    >
                      {t("v4.shop.filter.all")}
                    </button>
                  ) : (
                    <>
                      <Link className="btn" href="/contact">
                        {t("v4.shop.empty.cta1")}
                      </Link>
                      <Link className="btn btn--ghost" href="/#nl">
                        {t("v4.shop.empty.cta2")}
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
