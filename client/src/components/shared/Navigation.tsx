import {useSetText} from "@/lib/setCopy";
import {useStudio} from "@/components/shop/SetCollection";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { useLanguage } from "@/lib/LanguageContext";
import { cn } from "@/lib/utils";
import { ShoppingCartComponent } from "@/components/features/ShoppingCart";
import { SiteLogo } from "@/components/shared/SiteLogo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const LANGUAGES = [
  { code: "lv", label: "Latviešu" },
  { code: "en", label: "English" },
  { code: "ru", label: "Русский" },
  { code: "pl", label: "Polski" },
  { code: "uk", label: "Українська" },
] as const;

const ICONS = {
  search: "/brand/icons/search.svg",
  wishlist: "/brand/icons/wishlist.svg",
  bag: "/brand/icons/bag.svg",
  menu: "/brand/icons/menu.svg",
  close: "/brand/icons/close.svg",
};

/** Trosheen v4 site header: season ribbon sits above it (see Layout), drawer below. */
export function Navigation() {
  const [location] = useLocation();
  const search = useSearch();
  const st=useSetText(),{data:studio}=useStudio();
  const { t, language, setLanguage } = useLanguage();
  const [compact, setCompact] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => setCompact(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location, search]);

  useEffect(() => {
    if (!drawerOpen) return;
    const nav = panel.current!;
    const trigger = menu.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    nav.querySelector("button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
      if (event.key !== "Tab") return;
      const stops = nav.querySelectorAll<HTMLElement>("button, a[href]");
      const first = stops[0], last = stops[stops.length - 1];
      if (document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [drawerOpen]);

  const links = [
    { href: "/", label: t("v4.nav.home") },
    { href: "/shop", label: t("v4.nav.shop") },
    ...(studio?.enabled && studio.promote ? [{href:"/constructor",label:st("nav")}] : []),
    { href: "/about", label: t("v4.nav.story") },
    { href: "/gallery", label: t("v4.nav.gallery") },
    { href: "/blog", label: t("v4.nav.journal") },
    { href: "/guide", label: t("v4.nav.care") },
    { href: "/contact", label: t("v4.nav.contact") },
  ];

  const section = location === "/constructor" && new URLSearchParams(search).has("piece") ? "/shop" : location;
  const isActive = (href: string) =>
    href === "/" ? section === "/" : section === href || section.startsWith(href + "/");

  return (
    <>
      <header className={cn("site-header", compact && "is-compact")}>
        <div className="wrap">
          <Link className="brand" href="/" aria-label={t("v4.nav.home")}>
            <SiteLogo variant="lockup-horizontal" tone="spruce"
              alt="Trosheen" width={190} height={42} />
          </Link>

          <nav className="nav" aria-label={t("v4.nav.aria")}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="header-tools">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="lang hide-sm" aria-label={t("v4.nav.lang")}>
                  {language.toUpperCase()} <ChevronDown size={14} aria-hidden />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[170px]">
                {LANGUAGES.map((item) => (
                  <DropdownMenuItem
                    key={item.code}
                    onClick={() => setLanguage(item.code)}
                    className={cn(language === item.code && "font-semibold")}
                  >
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link className="icon-btn hide-sm" href="/shop?focus=search" aria-label={t("v4.nav.search")}>
              <img src={ICONS.search} alt="" />
            </Link>
            <Link className="icon-btn hide-sm" href="/shop?view=saved" aria-label={t("v4.nav.wishlist")}>
              <img src={ICONS.wishlist} alt="" />
            </Link>

            <ShoppingCartComponent />

            <button
              className="icon-btn menu-btn"
              ref={menu}
              aria-controls="site-drawer"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-label={t("v4.nav.open")}
            >
              <img src={ICONS.menu} alt="" />
            </button>
          </div>
        </div>
      </header>

      <div className={cn("drawer", drawerOpen && "is-open")} id="site-drawer" inert={!drawerOpen} aria-hidden={!drawerOpen}>
        <div className="drawer__scrim" onClick={() => setDrawerOpen(false)} />
        <nav className="drawer__panel" ref={panel} aria-label={t("v4.nav.menu")}
          onClick={event => { if ((event.target as Element).closest("a")) setDrawerOpen(false); }}>
          <button
            className="icon-btn"
            onClick={() => setDrawerOpen(false)}
            aria-label={t("v4.nav.close")}
            style={{ alignSelf: "flex-end" }}
          >
            <img src={ICONS.close} alt="" />
          </button>
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={isActive(link.href) ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
          <div className="drawer__tools">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                className="lang"
                onClick={() => setLanguage(item.code)}
                aria-pressed={language === item.code}
              >
                {item.code.toUpperCase()}
              </button>
            ))}
            <Link className="icon-btn" href="/shop?focus=search" aria-label={t("v4.nav.search")}>
              <img src={ICONS.search} alt="" />
            </Link>
            <Link className="icon-btn" href="/shop?view=saved" aria-label={t("v4.nav.wishlist")}>
              <img src={ICONS.wishlist} alt="" />
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
