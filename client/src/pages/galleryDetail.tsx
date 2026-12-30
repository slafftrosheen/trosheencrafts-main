import { Component, lazy, Suspense, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import type { PublicGalleryItem } from "@/components/gallery/GalleryMediaCard";
import { ArrowLeft, Heart, Share2, Maximize2, Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";
import { localizedText } from "@/lib/localizedContent";
import { apiClient } from "@/lib/apiClient";
import { toast } from "sonner";
import { BrandMotion } from "@/components/shared/BrandMotion";

import { useStudio } from "@/components/shop/SetCollection";
import { previewFinishes, previewFinishId } from "@/components/shop/castFinish";
import { studioAsset } from "@/components/shop/lampPreviews";
import { allowed, type ResolvedLine } from "../../../shared/setStudio";

// Photo and video pages never need to download the 3D engine.
const UploadedModel = lazy(() => import("@/components/gallery/UploadedModel"));
const CastViewer = lazy(() => import("@/components/shop/CandlePreview3D"));

class ModelErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function ThreeViewer({ modelUrl }: { modelUrl: string }) {
  const { data: studio, isPending } = useStudio();
  const path = new URL(modelUrl, window.location.href);
  const bundled = path.origin === window.location.origin && path.pathname.startsWith("/sets/");
  const parts = useMemo<ResolvedLine[] | undefined>(() => {
    if (!bundled || !studio?.enabled) return;
    const p = studio.pieces.find(piece => piece.active && piece.model === path.pathname);
    if (!p) return;
    const finish = previewFinishId(studio, p);
    const f = previewFinishes(studio, p).find(f => f.id === finish);
    if (!f) return;
    const w = p.candle ? studio.waxes.find(w => w.active && allowed(p.waxes, w.id)) : undefined;
    return [{ p, f, w, a: undefined, cents: 0 }];
  }, [studio, bundled, path.pathname]);

  if (bundled && isPending) return <div className="ts-stage" aria-busy="true" />;
  if (parts) return (
    <div className="ts-stage">
      <Suspense fallback={<div className="ts-poster"><img src={studioAsset(parts[0].p.image)} alt="" /></div>}>
        <CastViewer parts={parts} />
      </Suspense>
    </div>
  );

  return (
    <Suspense fallback={<div className="ts-stage" aria-busy="true" />}>
      <UploadedModel modelUrl={modelUrl} />
    </Suspense>
  );
}

function MediaViewer({ item }: { item: PublicGalleryItem }) {
  const zoom = useRef<HTMLDialogElement>(null);
  const { t, language } = useLanguage();
  const title = localizedText(item.title, item.titleTranslations, language);

  if (item.type === "3d") {
    const fallback = <div role="status" className="surface-muted flex min-h-[340px] items-center justify-center p-10 text-center text-muted-foreground">{t("gallery.model_unavailable")}</div>;
    // R2/CDN model URLs may not carry a .glb extension. Trust the persisted media type;
    // let GLTFLoader load the bytes and the boundary handle a genuine error.
    if (!item.mediaUrl) return fallback;
    return <ModelErrorBoundary key={item.mediaUrl} fallback={fallback}><ThreeViewer modelUrl={item.mediaUrl} /></ModelErrorBoundary>;
  }

  return (
    <>
      <div className="relative overflow-hidden rounded-3xl border border-border bg-muted">
        {item.type === "video" ? (
          <video src={item.mediaUrl} poster={item.thumbnailUrl ?? undefined} controls playsInline className="max-h-[75vh] w-full bg-black object-contain" />
        ) : (
          <img src={item.mediaUrl} alt={title} className="max-h-[75vh] w-full object-contain" />
        )}
        {item.type === "photo" && (
          <button
            type="button"
            onClick={() => zoom.current?.showModal()}
            className="absolute right-4 top-4 rounded-full bg-black/65 p-3 text-white backdrop-blur hover:bg-black/80"
            aria-label={t("gallery.view_fullscreen")}
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {item.type === "photo" && (
        <dialog ref={zoom} className="gallery-zoom" aria-label={title}>
          <button type="button" onClick={() => zoom.current?.close()} aria-label={t("gallery.close_fullscreen")}>
            <img src={item.mediaUrl} alt={title} />
            <X size={25} aria-hidden />
          </button>
        </dialog>
      )}
    </>
  );
}

export default function GalleryDetailPage() {
  const { t, language } = useLanguage();
  const [, params] = useRoute("/gallery/:slug");
  const slug = params?.slug;
  const state = useHistoryState<{ galleryFilters?: string } | null>();
  const galleryLink = "/gallery" + (typeof state?.galleryFilters === "string" && state.galleryFilters.startsWith("?") ? state.galleryFilters : "");
  const queryClient = useQueryClient();
  const [heartAnimation, setHeartAnimation] = useState(0);

  const { data: item, isLoading, isError } = useQuery({
    queryKey: ["galleryItem", slug],
    queryFn: () => apiClient.get<PublicGalleryItem>("/gallery/items/" + slug),
    enabled: !!slug,
  });

  const likeMutation = useMutation({
    mutationFn: (id: number) => apiClient.post("/gallery/items/" + id + "/like"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["galleryItem", slug] });
      setHeartAnimation((count) => count + 1);
      toast.success(t("gallery.liked"));
    },
    onError: () => toast.error(t("gallery.like_error")),
  });

  const heading = localizedText(item?.title, item?.titleTranslations, language);
  const details = localizedText(item?.description, item?.descriptionTranslations, language);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: heading, text: details, url: window.location.href });
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) toast.error(t("gallery.share_error"));
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("gallery.link_copied"));
    } catch {
      toast.error(t("gallery.share_error"));
    }
  };

  if (isLoading) {
    return <div className="site-container page-shell min-h-[60vh] animate-pulse bg-muted/40" />;
  }

  if (isError || !item) {
    return (
      <div className="site-container page-shell flex min-h-[60vh] items-center justify-center text-center">
        <div>
          <h1 className="font-serif text-4xl font-semibold">{t("gallery.item_not_found")}</h1>
          <Button asChild className="mt-6">
            <Link href={galleryLink}>{t("gallery.back_to_gallery")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="gallery-detail section section--tight">
      <div className="wrap">
        <Link
          href={galleryLink}
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("gallery.back_to_gallery")}
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_.65fr] lg:gap-14">
          <div>
            <MediaViewer item={item} />
            {!!item.tags?.length && (
              <div className="mt-4 flex flex-wrap gap-2">
                {item.tags.map((tag: string) => (
                  <span key={tag} className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">{item.type === "3d" ? t("gallery.model_label") : item.type === "photo" ? t("gallery.photos_label") : t("gallery.videos_label")}</p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {heading}
            </h1>
            {details && (
              <p className="mt-5 text-base leading-8 text-muted-foreground">{details}</p>
            )}

            <div className="mt-7 flex items-center gap-5 border-y border-border py-4 text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5"><Eye className="h-4 w-4" /> {item.viewCount}</span>
              <span className="flex items-center gap-1.5"><Heart className="h-4 w-4" /> {item.likes}</span>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 gallery-actions">
              <Button onClick={() => likeMutation.mutate(item.id)} disabled={likeMutation.isPending}>
                <BrandMotion name="heart" mode="manual" trigger={heartAnimation} className="h-7 w-7" poster="/brand/icons/wishlist.svg" />
                {t("gallery.like_this")}
              </Button>
              <Button variant="outline" onClick={handleShare}>
                <Share2 className="h-4 w-4" />
                {t("gallery.share")}
              </Button>
            </div>

            {item.type === "3d" && (
              <p className="gallery-control-note">
                {t("gallery.model_help")}
              </p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
