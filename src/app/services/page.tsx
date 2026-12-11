import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ServicesCatalog } from "@/components/ServicesCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services & Pricing",
  description:
    "Explore Bridal Makeup, Hair Care, Beauty Care, Skin Care, Nail Care, and Makeup Artist services at Charles & Grace Beauty Studio, Colombo 6.",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const [categories, services, settings] = await Promise.all([
    db.getServiceCategories(),
    db.getServices(),
    db.getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col gap-10">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
              6 Signature Disciplines
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-deep-burgundy">
              Services &amp; Studio Menu
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Every service is tailored to your complexion, hair texture, and occasion. Select a treatment to view details or reserve your appointment online.
            </p>
          </div>

          <ServicesCatalog
            categories={categories}
            services={services}
            initialCategory={params.category || "all"}
          />
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
