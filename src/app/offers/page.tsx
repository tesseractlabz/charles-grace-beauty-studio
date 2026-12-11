import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { db } from "@/lib/db";
import { formatLkr } from "@/lib/colombo-time";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Offers & Packages",
  description:
    "Explore bridal packages, seasonal beauty rituals, and studio promotions at Charles & Grace Beauty Studio, Colombo 6.",
};

export default async function OffersPage() {
  const [offers, settings] = await Promise.all([
    db.getOffers({ activeOnly: true }),
    db.getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col gap-12">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
              Curated Studio Campaigns
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-deep-burgundy">
              Special Offers &amp; Bridal Packages
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Seasonal rituals and tailored bridal packages. Rates (*) are editable placeholder figures maintained by the studio owner.
            </p>
          </div>

          {offers.length === 0 ? (
            <div className="bg-surface-container-low border border-outline-variant rounded-sm p-12 text-center">
              <p className="font-headline text-headline-md text-deep-burgundy">
                No seasonal offers are active right now.
              </p>
              <p className="font-body text-body-md text-on-surface-variant mt-2">
                Please explore our signature studio services or contact us for bespoke bridal quotes.
              </p>
              <Link
                href="/services"
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-deep-burgundy text-warm-ivory font-label text-label-md"
              >
                <span>Explore Services</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {offers.map((offer) => {
                const savings = Math.max(
                  0,
                  offer.originalPriceLkr - offer.offerPriceLkr
                );
                return (
                  <article
                    key={offer.id}
                    className="bg-surface-container-low border border-outline-variant rounded-sm overflow-hidden flex flex-col justify-between hover:border-champagne-gold transition-colors"
                  >
                    <div>
                      <div className="relative h-64 bg-surface-container overflow-hidden">
                        <img
                          src={offer.imageUrl}
                          alt={offer.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-3 py-1 rounded-sm bg-deep-burgundy text-champagne-gold font-label text-label-sm uppercase tracking-wider">
                          {offer.badgeLabel}
                        </span>
                        {savings > 0 && (
                          <span className="absolute top-3 right-3 px-3 py-1 rounded-sm bg-champagne-gold text-on-accent font-label text-label-sm uppercase tracking-wider tabular-nums">
                            Save {formatLkr(savings)}
                          </span>
                        )}
                      </div>
                      <div className="p-7 flex flex-col gap-3">
                        <div className="flex items-center gap-2 text-xs font-label uppercase tracking-wider text-on-surface-variant tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-rosewood" />
                          <span>
                            Valid {offer.startDate} – {offer.expiryDate}
                          </span>
                        </div>
                        <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                          {offer.title}
                        </h2>
                        <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                          {offer.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-7 py-5 border-t border-outline-variant flex items-center justify-between gap-4">
                      <div className="flex items-baseline gap-3 tabular-nums">
                        <span className="font-title text-title-lg text-deep-burgundy">
                          {formatLkr(offer.offerPriceLkr, true)}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant line-through">
                          {formatLkr(offer.originalPriceLkr)}
                        </span>
                      </div>
                      <Link
                        href={
                          offer.linkedServiceId
                            ? `/booking?service=${encodeURIComponent(offer.linkedServiceId)}`
                            : "/booking"
                        }
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-md transition-colors"
                      >
                        <span>Book Package</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
