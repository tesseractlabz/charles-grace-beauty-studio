"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, X } from "lucide-react";
import { formatLkr } from "@/lib/colombo-time";
import type { Service, ServiceCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ServicesCatalog({
  categories,
  services,
  initialCategory = "all",
}: {
  categories: ServiceCategory[];
  services: Service[];
  initialCategory?: string;
}) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [activeImage, setActiveImage] = useState<string>("");

  const filtered =
    activeCategory === "all"
      ? services
      : services.filter((s) => s.categorySlug === activeCategory);

  function openModal(service: Service) {
    setSelectedService(service);
    setActiveImage(service.mainImage);
  }

  useEffect(() => {
    if (!selectedService) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedService(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedService]);

  return (
    <div className="flex flex-col gap-10">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2.5 border-b border-outline-variant pb-6">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={cn(
            "px-4 py-2 rounded-sm font-label text-label-md transition-colors cursor-pointer",
            activeCategory === "all"
              ? "bg-deep-burgundy text-warm-ivory border border-deep-burgundy"
              : "bg-surface-container-low text-deep-burgundy border border-outline-variant hover:border-champagne-gold"
          )}
        >
          All Services ({services.length})
        </button>
        {categories.map((cat) => {
          const count = services.filter((s) => s.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={cn(
                "px-4 py-2 rounded-sm font-label text-label-md transition-colors cursor-pointer",
                activeCategory === cat.slug
                  ? "bg-deep-burgundy text-warm-ivory border border-deep-burgundy"
                  : "bg-surface-container-low text-deep-burgundy border border-outline-variant hover:border-champagne-gold"
              )}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Placeholder Rate Notice */}
      <div className="bg-surface-container-low border-l-2 border-champagne-gold px-5 py-3.5 text-body-sm text-on-surface-variant flex flex-wrap items-center justify-between gap-2">
        <span>
          * Indicative studio rates are editable placeholder pricing and may be updated directly by the salon owner.
        </span>
        <span className="font-label text-label-sm uppercase tracking-wider text-deep-burgundy">
          Sri Lanka LKR • Asia/Colombo
        </span>
      </div>

      {/* Services Grid */}
      {filtered.length === 0 ? (
        <div className="bg-surface-container-low border border-outline-variant rounded-sm p-12 text-center">
          <p className="font-headline text-headline-md text-deep-burgundy">
            No services are currently listed under this category.
          </p>
          <p className="font-body text-body-md text-on-surface-variant mt-2">
            Please select another category or contact the studio for bespoke requests.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filtered.map((srv) => (
            <article
              key={srv.id}
              className="flex flex-col justify-between bg-surface-container-low border border-outline-variant rounded-sm overflow-hidden group hover:border-champagne-gold transition-colors duration-300"
            >
              <div className="flex flex-col">
                <button
                  type="button"
                  onClick={() => openModal(srv)}
                  className="relative h-64 w-full overflow-hidden bg-surface-container text-left cursor-pointer"
                >
                  <img
                    src={srv.mainImage}
                    alt={srv.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-deep-burgundy/90 text-warm-ivory font-label text-label-sm uppercase tracking-wider">
                    {srv.categoryName}
                  </span>
                  {srv.isFeatured && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-sm bg-champagne-gold text-on-accent font-label text-label-sm uppercase tracking-wider">
                      Signature
                    </span>
                  )}
                </button>

                <div className="p-6 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-headline text-headline-md text-deep-burgundy leading-snug">
                      {srv.title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-sm border-y border-outline-variant/60 py-2.5">
                    <span className="font-title text-title-md text-oxblood tabular-nums">
                      {formatLkr(srv.priceLkr, srv.isPlaceholderPrice)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-rosewood" />
                      {srv.durationMinutes} mins
                    </span>
                  </div>

                  <p className="font-body text-body-md text-on-surface-variant line-clamp-3">
                    {srv.description}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => openModal(srv)}
                  className="font-label text-label-md text-deep-burgundy hover:text-oxblood border-b border-deep-burgundy/60 pb-0.5 cursor-pointer"
                >
                  Details &amp; Photos
                </button>
                <Link
                  href={`/booking?service=${encodeURIComponent(srv.id)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-md transition-colors"
                >
                  <span>Book Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Service Detail & Additional Images Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedService.title}
        >
          <div className="bg-surface border border-champagne-gold/40 rounded-sm max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="relative h-72 sm:h-80 bg-surface-container">
              <img
                src={activeImage || selectedService.mainImage}
                alt={selectedService.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close service details"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-deep-burgundy/90 text-warm-ivory flex items-center justify-center hover:bg-oxblood cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedService.additionalImages.length > 0 && (
              <div className="px-6 pt-4 flex gap-3 overflow-x-auto">
                {[selectedService.mainImage, ...selectedService.additionalImages].map(
                  (img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(img)}
                      className={cn(
                        "w-16 h-16 rounded-sm overflow-hidden border-2 shrink-0 cursor-pointer",
                        activeImage === img
                          ? "border-deep-burgundy"
                          : "border-outline-variant"
                      )}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  )
                )}
              </div>
            )}

            <div className="p-6 sm:p-8 flex flex-col gap-4">
              <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
                {selectedService.categoryName}
              </span>
              <h3 className="font-display text-headline-lg text-deep-burgundy">
                {selectedService.title}
              </h3>
              <div className="flex flex-wrap items-center gap-6 py-2 border-y border-outline-variant text-sm">
                <span className="font-title text-title-lg text-oxblood tabular-nums">
                  {formatLkr(
                    selectedService.priceLkr,
                    selectedService.isPlaceholderPrice
                  )}
                </span>
                <span className="inline-flex items-center gap-1.5 text-on-surface-variant tabular-nums">
                  <Clock className="w-4 h-4 text-rosewood" />
                  {selectedService.durationMinutes} minutes
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                {selectedService.description}
              </p>
              <div className="pt-3 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="px-5 py-2.5 rounded-sm border border-outline-variant text-on-surface font-label text-label-md hover:border-deep-burgundy cursor-pointer"
                >
                  Close
                </button>
                <Link
                  href={`/booking?service=${encodeURIComponent(selectedService.id)}`}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-md"
                >
                  <span>Book This Service</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
