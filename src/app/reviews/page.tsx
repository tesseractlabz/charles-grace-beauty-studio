import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ReviewsClient } from "@/components/ReviewsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Client Reviews",
  description:
    "Read genuine owner-verified reviews or share your experience at Charles & Grace Beauty Studio, Colombo 6.",
};

export default async function ReviewsPage() {
  const [reviewsData, services, settings] = await Promise.all([
    db.getReviews(),
    db.getServices(),
    db.getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col gap-12">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
              Verified Testimonials
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-deep-burgundy">
              Client Reflections &amp; Ratings
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Every review displayed on our website is submitted by a genuine visitor and moderated by our studio owner.
            </p>
          </div>

          <ReviewsClient
            initialReviews={reviewsData.reviews}
            stats={reviewsData.stats}
            services={services}
          />
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
