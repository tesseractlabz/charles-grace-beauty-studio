import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the story, mission, values, interior sanctuary, and professional beauty team of Charles & Grace Beauty Studio in Colombo 6.",
};

export default async function AboutPage() {
  const [content, settings, staff] = await Promise.all([
    db.getHomepageContent(),
    db.getSiteSettings(),
    db.getStaff(true),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        {/* Page Header */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 pb-14 border-b border-outline-variant">
          <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
            Our Heritage &amp; Philosophy
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-deep-burgundy mt-2 max-w-3xl">
            {content.aboutHeading}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant mt-5 max-w-2xl leading-relaxed">
            {content.aboutBody}
          </p>
        </section>

        {/* Brand Story & Interior */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center border-b border-outline-variant">
          <div className="lg:col-span-6 overflow-hidden rounded-sm border border-outline-variant">
            <img
              src={content.aboutImageUrl}
              alt="Charles & Grace Beauty Studio interior"
              className="w-full h-96 lg:h-[460px] object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
              Brand Story
            </span>
            <h2 className="font-display text-headline-lg text-deep-burgundy">
              Crafted for Unhurried Luxury
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant leading-relaxed">
              {content.aboutStory}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-outline-variant">
              <div>
                <h3 className="font-label text-label-md uppercase tracking-wider text-deep-burgundy">
                  Our Mission
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant mt-2 leading-relaxed">
                  {content.aboutMission}
                </p>
              </div>
              <div>
                <h3 className="font-label text-label-md uppercase tracking-wider text-deep-burgundy">
                  Our Vision
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant mt-2 leading-relaxed">
                  {content.aboutVision}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 border-b border-outline-variant">
          <div className="flex flex-col gap-2 mb-10">
            <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
              Guiding Principles
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-burgundy">
              Studio Core Values
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.aboutValues.map((val, idx) => (
              <div
                key={val.title}
                className="bg-surface-container-low border border-outline-variant rounded-sm p-7 flex flex-col gap-3"
              >
                <span className="font-display text-headline-md text-champagne-gold tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="font-headline text-headline-md text-deep-burgundy">
                  {val.title}
                </h3>
                <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Team Profiles */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
                Experience &amp; Expertise
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-burgundy mt-1">
                Meet Our Studio Specialists
              </h2>
            </div>
            <Link
              href="/booking"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-md self-start sm:self-auto"
            >
              <span>Book With Our Team</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {staff.map((member) => (
              <article
                key={member.id}
                className="bg-surface-container-low border border-outline-variant rounded-sm overflow-hidden flex flex-col"
              >
                <div className="h-80 overflow-hidden bg-surface-container">
                  <img
                    src={member.avatarUrl}
                    alt={member.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col gap-2">
                  <span className="font-label text-label-sm uppercase tracking-wider text-rosewood">
                    {member.specialty}
                  </span>
                  <h3 className="font-headline text-headline-md text-deep-burgundy">
                    {member.name}
                  </h3>
                  <p className="font-title text-title-md text-oxblood">
                    {member.roleTitle}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1 leading-relaxed">
                    {member.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
