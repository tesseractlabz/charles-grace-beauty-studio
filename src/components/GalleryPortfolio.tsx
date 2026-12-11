"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import type { GalleryCategory, GalleryItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export function GalleryPortfolio({
  categories,
  items,
}: {
  categories: GalleryCategory[];
  items: GalleryItem[];
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [mediaFilter, setMediaFilter] = useState<"all" | "image" | "video">(
    "all"
  );
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const beforeAfterItems = items.filter(
    (g) => g.isBeforeAfter && g.beforeImageUrl && g.afterImageUrl
  );

  const filtered = items.filter((item) => {
    if (activeCategory !== "all" && item.categorySlug !== activeCategory) {
      return false;
    }
    if (mediaFilter !== "all" && item.mediaType !== mediaFilter) {
      return false;
    }
    return true;
  });

  const activeItem =
    lightboxIdx !== null && filtered[lightboxIdx] ? filtered[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setLightboxIdx(null);
      } else if (e.key === "ArrowLeft" && filtered.length > 1) {
        setLightboxIdx((prev) =>
          prev === null ? 0 : (prev - 1 + filtered.length) % filtered.length
        );
      } else if (e.key === "ArrowRight" && filtered.length > 1) {
        setLightboxIdx((prev) =>
          prev === null ? 0 : (prev + 1) % filtered.length
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, filtered.length]);

  return (
    <div className="flex flex-col gap-14">
      {/* Before & After Interactive Transformations */}
      {beforeAfterItems.length > 0 && (
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-1 border-b border-outline-variant pb-4">
            <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
              Before &amp; After
            </span>
            <h2 className="font-display text-headline-lg text-deep-burgundy">
              Studio Transformations
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {beforeAfterItems.map((item) => (
              <BeforeAfterSlider
                key={item.id}
                beforeUrl={item.beforeImageUrl}
                afterUrl={item.afterImageUrl}
                title={item.title}
                caption={item.caption}
              />
            ))}
          </div>
        </section>
      )}

      {/* Portfolio Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant pb-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={cn(
              "px-4 py-2 rounded-sm font-label text-label-md transition-colors cursor-pointer",
              activeCategory === "all"
                ? "bg-deep-burgundy text-warm-ivory"
                : "bg-surface-container-low text-deep-burgundy border border-outline-variant hover:border-champagne-gold"
            )}
          >
            All Portfolio
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={cn(
                "px-4 py-2 rounded-sm font-label text-label-md transition-colors cursor-pointer",
                activeCategory === cat.slug
                  ? "bg-deep-burgundy text-warm-ivory"
                  : "bg-surface-container-low text-deep-burgundy border border-outline-variant hover:border-champagne-gold"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {(["all", "image", "video"] as const).map((mf) => (
            <button
              key={mf}
              type="button"
              onClick={() => setMediaFilter(mf)}
              className={cn(
                "px-3 py-1.5 rounded-sm font-label text-label-sm uppercase tracking-wider cursor-pointer",
                mediaFilter === mf
                  ? "bg-oxblood text-warm-ivory"
                  : "bg-surface-container-low text-on-surface-variant border border-outline-variant"
              )}
            >
              {mf === "all" ? "All Media" : mf === "image" ? "Photos" : "Videos"}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Masonry / Editorial Grid */}
      {filtered.length === 0 ? (
        <div className="bg-surface-container-low border border-outline-variant rounded-sm p-12 text-center">
          <p className="font-headline text-headline-md text-deep-burgundy">
            No portfolio media matches this filter yet.
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-2">
            The studio owner can upload photos and videos anytime from the mobile dashboard.
          </p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {filtered.map((item, idx) => (
            <figure
              key={item.id}
              className="break-inside-avoid bg-surface-container-low border border-outline-variant rounded-sm overflow-hidden group cursor-pointer hover:border-champagne-gold transition-colors"
              onClick={() => setLightboxIdx(idx)}
            >
              <div className="relative overflow-hidden bg-surface-container">
                {item.mediaType === "video" ? (
                  <div className="relative">
                    <video
                      src={item.mediaUrl}
                      poster={item.thumbnailUrl || undefined}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-auto object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <span className="w-12 h-12 rounded-full bg-deep-burgundy/90 border border-champagne-gold text-warm-ivory flex items-center justify-center">
                        <Play className="w-5 h-5 ml-0.5" />
                      </span>
                    </span>
                  </div>
                ) : (
                  <img
                    src={item.mediaUrl}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-auto object-cover group-hover:scale-103 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                )}
              </div>
              <figcaption className="p-4 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm uppercase tracking-wider text-rosewood">
                    {item.categoryName}
                  </span>
                </div>
                <span className="font-headline text-title-lg text-deep-burgundy">
                  {item.title}
                </span>
                {item.caption && (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {item.caption}
                  </p>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {/* Full-Screen Lightbox Viewer */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-deep-burgundy text-warm-ivory border border-champagne-gold/50 flex items-center justify-center hover:bg-oxblood cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous media"
                onClick={() =>
                  setLightboxIdx((prev) =>
                    prev === null
                      ? 0
                      : (prev - 1 + filtered.length) % filtered.length
                  )
                }
                className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-deep-burgundy/80 text-warm-ivory border border-champagne-gold/40 flex items-center justify-center hover:bg-oxblood cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next media"
                onClick={() =>
                  setLightboxIdx((prev) =>
                    prev === null ? 0 : (prev + 1) % filtered.length
                  )
                }
                className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-deep-burgundy/80 text-warm-ivory border border-champagne-gold/40 flex items-center justify-center hover:bg-oxblood cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="max-w-4xl w-full flex flex-col items-center gap-4">
            {activeItem.mediaType === "video" ? (
              <video
                src={activeItem.mediaUrl}
                controls
                autoPlay
                className="max-h-[78vh] w-auto rounded-sm border border-champagne-gold/30"
              />
            ) : (
              <img
                src={activeItem.mediaUrl}
                alt={activeItem.title}
                className="max-h-[78vh] w-auto object-contain rounded-sm border border-champagne-gold/30"
              />
            )}
            <div className="text-center text-warm-ivory max-w-xl">
              <p className="font-display text-headline-md">{activeItem.title}</p>
              {activeItem.caption && (
                <p className="font-body text-body-sm text-warm-ivory/75 mt-1">
                  {activeItem.caption}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
