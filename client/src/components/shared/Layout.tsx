import { useStudio } from "@/components/shop/SetCollection";
import { studioAsset } from "@/components/shop/lampPreviews";
import { useLayoutEffect, useRef, type MouseEvent } from "react";
import { useLocation, useSearch } from "wouter";
import { useLanguage } from "@/lib/LanguageContext";
import { useBrandMotion } from "@/lib/useBrandMotion";
import { SEO } from "./SEO";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { NetworkStatus } from "./NetworkStatus";
import { SeasonRibbon } from "@/components/brand/SeasonRibbon";
import { PageVeil } from "@/components/brand/PageVeil";

interface LayoutProps {
  children: React.ReactNode;
}

type ShopCard = { href: string; offset: number };

// Keep the card's position on the shop history entry, even when the buyer
// switches pieces in the constructor. A new trip to Shop starts at the top.
function rememberCard(event: MouseEvent<HTMLElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="/constructor?"]');
  if (!link) return;
  const shopCard: ShopCard = { href: link.href, offset: link.getBoundingClientRect().top };
  history.replaceState({ ...history.state, shopCard }, "");
}

/** Trosheen v4 storefront shell: season ribbon, header + drawer, page, footer. */
export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { t, language } = useLanguage();
  const { data: studio } = useStudio();
  const query = new URLSearchParams(useSearch());
  const sets = location === "/constructor" && studio?.enabled ? studio : null;
  // Only a published catalogue ID can form a share link. Keep basket edits,
  // search terms and arbitrary query parameters out of the page metadata.
  const piece = !query.has("edit") && !query.has("set")
    ? sets?.pieces.find(p => p.active && p.id === query.get("piece")) : undefined;
  const subject = piece ?? sets?.presets.find(k => k.id === query.get("set")) ?? sets?.presets[0];
  const image = subject?.image;
  const rootRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const previousPath = useRef(location);

  useBrandMotion(rootRef);

  useLayoutEffect(() => {
    if (previousPath.current === location) return;
    previousPath.current = location;
    const main = mainRef.current;
    const saved: ShopCard | undefined = location === "/shop" ? history.state?.shopCard : undefined;
    const card = saved && Array.from(main?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? [])
      .find(link => link.href === saved.href);
    // CSS smooth scrolling can stop halfway down a newly mounted 3D view.
    if (!window.location.hash) {
      const top = card && saved ? window.scrollY + card.getBoundingClientRect().top - saved.offset : 0;
      window.scrollTo({ top, behavior: "instant" });
    }
    (card || main)?.focus({ preventScroll: true });
  }, [location]);

  const seoTitles: Record<string, string> = {
    "/shop": "nav_shop",
    "/about": "nav_story",
    "/gallery": "nav_gallery",
    "/blog": "nav_blog",
    "/guide": "v4.nav.care",
    "/contact": "v4.nav.contact",
    "/cart": "cart.basket",
    "/checkout": "checkout.title",
    "/order-confirmation": "confirm.title",
  };
  const seoDescriptions: Record<string, string> = {
    "/shop": "v4.shop.lead",
    "/gallery": "v4.gallery.lead",
    "/blog": "v4.journal.lead",
    "/guide": "v4.care.hero.lead",
    "/contact": "v4.contact.lead",
    "/about": "v4.story.hero.lead",
  };
  const seoDescriptionKey = seoDescriptions[location] || "brand.intro";

  const seoKey = location.startsWith("/shop/")
    ? "nav_shop"
    : location.startsWith("/gallery/")
      ? "nav_gallery"
      : location.startsWith("/blog/")
        ? "nav_blog"
        : seoTitles[location];

  return (
    <div className="storefront min-h-screen flex flex-col" ref={rootRef}>
      <a className="skip" href="#saturs">
        {t("v4.nav.skip")}
      </a>

      <SEO
        title={piece?.name[language] ?? sets?.title[language] ?? t(location === "/" ? "brand.seo_home" : seoKey || "brand.tagline")}
        description={piece?.detail[language] ?? sets?.intro[language] ?? t(seoDescriptionKey)}
        image={image ? studioAsset(image) : undefined}
        url={piece ? window.location.origin + "/constructor?piece=" + encodeURIComponent(piece.id) : undefined}
      />

      <SeasonRibbon />
      <Navigation />

      <main
        id="saturs"
        key={location}
        ref={mainRef}
        onClickCapture={location === "/shop" ? rememberCard : undefined}
        tabIndex={-1}
        className={location === "/constructor" || location === "/shop"
          ? "flex-1 w-full outline-none"
          : "page-fade flex-1 w-full outline-none"}
      >
        {children}
      </main>

      <Footer />
      <NetworkStatus />
      <PageVeil routeKey={location} />
    </div>
  );
}
