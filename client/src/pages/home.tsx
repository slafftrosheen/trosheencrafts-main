import { SetFeature, useStudio, VeidoliFeature } from "@/components/shop/SetCollection";
import { workshopPhotos } from "@/components/shop/workshopPhotos";
import { useSetText } from "@/lib/setCopy";
import { ArrowRight, ArrowUpRight, Box, Plus } from "lucide-react";
import { useMemo } from "react";
import { Link } from "wouter";
import { useLanguage } from "@/lib/LanguageContext";
import { useHomepageImages } from "@/hooks/useHomepageImages";
import { DEFAULT_HOMEPAGE_IMAGES } from "@/lib/homepageImages";
import { useProducts } from "@/hooks/useApi";
import { Lottie } from "@/components/brand/Lottie";
import { Ornament } from "@/components/brand/Ornament";
import { SplitWords } from "@/components/brand/SplitWords";
import { NewsletterForm } from "@/components/brand/NewsletterForm";
import { ProductCardV4 } from "@/components/brand/ProductCardV4";
import { PromotionalGallery } from "@/components/PromotionalGallery";
import { GalleryPreview } from "@/components/gallery/GalleryPreview";

export default function HomePage() {
  const { t, language } = useLanguage();
  const st = useSetText();
  const { data: studio } = useStudio();
  const { image } = useHomepageImages();
  const { data: products } = useProducts();

  const hero = image("hero");
  const bundledHero = hero === DEFAULT_HOMEPAGE_IMAGES.hero;
  const featured = bundledHero && studio?.enabled && studio.promote
    ? studio.pieces.filter(piece => piece.active && workshopPhotos(piece).length) : [];
  const first = featured.find(piece => piece.id === "76_Plivurs") ?? featured[0];
  const galleryFeature = image("galleryFeature");
  const journalFeature = image("journalFeature");

  const published = useMemo(
    () => (products || []).filter((product) => product.published),
    [products],
  );
  const rail = useMemo(
    () =>
      [...published]
        .sort(
          (a, b) =>
            Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
            Date.parse(b.createdAt) - Date.parse(a.createdAt),
        )
        .slice(0, 6),
    [published],
  );

  return (
    <div className="workshop-home">
      <section className="hero" data-veidoli={bundledHero || undefined} lang={language}>
        <picture className="hero__media">
          {bundledHero && <>
            <source
              media="(max-width:700px)"
              srcSet="/heroes/veidoli-mobile-640.webp 640w, /heroes/veidoli-mobile-941.webp 941w"
              sizes="100vw"
              type="image/webp"
            />
            <source
              srcSet="/heroes/veidoli-desktop-1280.webp 1280w, /heroes/veidoli-desktop-1902.webp 1902w"
              sizes="100vw"
              type="image/webp"
            />
          </>}
          <img
            src={hero}
            alt={t(bundledHero ? "v4.hero.veidoli" : "v4.hero.alt")}
            fetchPriority="high"
          />
        </picture>

        <div className="wrap hero__content">
          <p className="eyebrow">{t("v4.hero.eyebrow")}</p>
          <SplitWords text={t("brand.tagline")} />
          <p className="lead">{t("v4.hero.lead")}</p>
          <div className="btn-row">
            <Link className={bundledHero ? "btn" : "btn btn--linen"} href="/shop">
              {t("v4.hero.ctaPieces")} <ArrowRight size={18} strokeWidth={1.6} aria-hidden />
            </Link>
            {first ? (
              <Link className="quiet-link" href={"/constructor?piece=" + first.id}>
                <Box size={18} strokeWidth={1.6} aria-hidden /> {st("view3d")}
              </Link>
            ) : (
              <Link className="quiet-link" href="/about">
                {t("v4.hero.ctaFamily")} <ArrowUpRight size={18} aria-hidden />
              </Link>
            )}
          </div>
        </div>

        {featured.map(piece => (
          <Link className="hero__object" data-piece={piece.id} key={piece.id}
            href={"/constructor?piece=" + piece.id}
            aria-label={piece.name[language] + " · " + st("view3d")}>
            <Plus size={19} strokeWidth={1.6} aria-hidden />
            <span>{piece.name[language].split(" · ")[0]} <ArrowUpRight size={16} aria-hidden /></span>
          </Link>
        ))}
      </section>

      <VeidoliFeature />
      <div className="wrap home-promotions">
        <PromotionalGallery embedded />
      </div>
      {rail.length > 0 && (
        <section className="section section--tight">
          <div className="wrap">
            <div className="edition__header">
              <div>
                <p className="eyebrow">{t("v4.fresh.eyebrow")}</p>
                <h2>{t("v4.fresh.title")}</h2>
              </div>
              <Link className="quiet-link" href="/shop">
                {t("v4.fresh.all")} <ArrowUpRight size={18} aria-hidden />
              </Link>
            </div>
            <div className="rail">
              {rail.map((product, index) => (
                <ProductCardV4 key={product.id} product={product} delay={index * 70} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section--spruce workshop-letter">
        <div className="wrap split">
          <div className="workshop-letter__pair" data-reveal>
            <img src={image("storyHeritage")} alt={t("v4.letter.caption1")} loading="lazy" />
            <img src={image("storyMakers")} alt={t("v4.letter.caption2")} loading="lazy" />
          </div>
          <div className="workshop-letter__text" data-reveal>
            <p className="eyebrow"><Ornament name="auseklis" size="sm" /> {t("v4.letter.eyebrow")}</p>
            <h2>{t("v4.band.title")}</h2>
            <p>{t("v4.letter.p1")}</p>
            <p>{t("v4.letter.p2")}</p>
            <div>
              <Link className="quiet-link" href="/about">{t("v4.band.cta")} <ArrowRight size={18} aria-hidden /></Link>
              <img className="signature" src={language === "en"
                ? "/brand/trosheen-signature-with-warm-hands-olegs.svg"
                : "/brand/trosheen-signature-ar-siltam-rokam-olegs.svg"}
                alt={t("v4.letter.signAlt")} loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <SetFeature />

      {/* ---------- making steps ---------- */}
      <section className="section">
        <div className="wrap">
          <div className="center" data-reveal>
            <p className="eyebrow">
              <Ornament name="jumis" size="sm" draw /> {t("v4.steps.eyebrow")}
            </p>
            <h2>
              {t("v4.steps.title")} <mark data-mark>{t("v4.steps.titleMark")}</mark>
            </h2>
            <p className="lead">{t("v4.steps.lead")}</p>
          </div>
          <div className="steps" style={{ marginTop: "3rem" }}>
            {[
              { lottie: "trosheen-13-step-recipe.json", mode: "view" as const },
              { lottie: "trosheen-14-step-pour.json", mode: "view" as const },
              { lottie: "trosheen-15-step-sculpt.json", mode: "view" as const },
              { lottie: "trosheen-16-step-rest.json", mode: "loop" as const },
              { lottie: "trosheen-17-step-paint.json", mode: "view" as const },
              { lottie: "trosheen-18-step-wrap.json", mode: "view" as const },
            ].map((step, index) => (
              <article
                className="step"
                key={step.lottie}
                data-reveal
                style={{ "--delay": `${(index % 3) * 120}ms` } as React.CSSProperties}
              >
                <div className="step__icon">
                  <Lottie file={step.lottie} mode={step.mode} />
                </div>
                <h3>{t(`v4.step${index + 1}.title`)}</h3>
                <p>{t(`v4.step${index + 1}.desc`)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <GalleryPreview editorialImage={galleryFeature} />

      <section className="section section--warm home-journal">
        <div className="wrap split">
          <div data-reveal>
            <p className="eyebrow">{t("v4.duo.journal.meta")}</p>
            <h2>{t("v4.duo.journal.title")}</h2>
            <p className="lead">{t("v4.duo.journal.note")}</p>
            <Link className="quiet-link" href="/blog">
              {t("v4.duo.journal.cta")} <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
          <Link className="home-journal__image" href="/blog" data-reveal>
            <img src={journalFeature || "/photos/piece-03.webp"} alt={t("v4.duo.journal.title")} loading="lazy" />
          </Link>
        </div>
      </section>

      {/* ---------- letters from the workshop ---------- */}
      <section className="section" id="nl">
        <div className="wrap">
          <div className="newsletter" data-reveal>
            <div>
              <p className="eyebrow">
                <Ornament name="saule" size="sm" draw /> {t("v4.news.eyebrow")}
              </p>
              <h2>{t("v4.news.title")}</h2>
              <p className="lead" style={{ margin: 0 }}>
                {t("v4.news.lead")}
              </p>
            </div>
            <NewsletterForm source="homepage" />
          </div>
        </div>
      </section>
    </div>
  );
}
