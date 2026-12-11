import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GalleryPortfolio } from "@/components/GalleryPortfolio";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery & Portfolio",
  description:
    "Bridal makeup, hair styling, skin care, nail art, video reels, and before-and-after transformations from Charles & Grace Beauty Studio.",
};

export default async function GalleryPage() {
  const [categories, items, settings] = await Promise.all([
    db.getGalleryCategories(),
    db.getGallery(),
    db.getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col gap-10">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
              Visual Portfolio
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-deep-burgundy">
              Studio Gallery &amp; Transformations
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Curated bridal dressings, hair rituals, skin clarity, nail artistry, and studio reels uploaded directly from our studio.
            </p>
          </div>

          <GalleryPortfolio categories={categories} items={items} />
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
