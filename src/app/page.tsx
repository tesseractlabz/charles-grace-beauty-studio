import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import { db } from "@/lib/db";
import { formatLkr } from "@/lib/colombo-time";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { InquiryForm } from "@/components/InquiryForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    content,
    settings,
    categories,
    services,
    gallery,
    offers,
    reviewsData,
  ] = await Promise.all([
    db.getHomepageContent(),
    db.getSiteSettings(),
    db.getServiceCategories(),
    db.getServices(),
    db.getGallery({ featuredOnly: true }),
    db.getOffers({ activeOnly: true }),
    db.getReviews(),
  ]);

  // Show up to 6 services representing the 6 official categories
  const featuredServices = categories
    .map(
      (cat) =>
        services.find((s) => s.categoryId === cat.id && s.isFeatured) ||
        services.find((s) => s.categoryId === cat.id)
    )
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const beforeAfterItem = gallery.find(
    (g) => g.isBeforeAfter && g.beforeImageUrl && g.afterImageUrl
  );
  const galleryPreview = gallery.filter((g) => !g.isBeforeAfter).slice(0, 4);

  const socials = [
    { label: "Instagram", url: settings.instagramUrl },
    { label: "Facebook", url: settings.facebookUrl },
    { label: "TikTok", url: settings.tiktokUrl },
    { label: "YouTube", url: settings.youtubeUrl },
  ].filter((s) => s.url && s.url.trim().length > 0);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar transparentOverHero />

      <main className="flex-1">
        {/* 1. Full-Bleed Editorial Luxury Hero (Warm Espresso-Cocoa & Rose-Gold) */}
        <section className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#1B120E]">
          {/* Full-bleed 16:9 portrait shifted slightly down with object-top so her full head is visible */}
          <img
            src={
              content.heroImageUrl === "/images/hero-bridal.jpg" ||
                content.heroImageUrl === "/images/hero-cocoa-glow.jpeg" ||
                content.heroImageUrl === "/images/hero-glam-glow.jpg" ||
                content.heroImageUrl === "/images/hero-uploaded-girl.jpg" ||
                content.heroImageUrl === "/images/hero-flipped-girl.jpg"
                ? "/images/hero-flipped-dressed.jpg"
                : content.heroImageUrl
            }
            alt="Luxury bridal makeup artistry at Charles & Grace Beauty Studio"
            style={{
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 8%, black 100%)",
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 8%, black 100%)",
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 top-8 sm:top-10 w-full h-[calc(100%-2rem)] sm:h-[calc(100%-2.5rem)] object-cover object-top"
          />

          {/* Crisp, dynamic floating golden shining circles + soft bokeh on left & right of her hair */}
          <svg
            aria-hidden="true"
            viewBox="0 0 900 900"
            fill="none"
            className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 h-full w-full md:w-[62%] lg:w-[56%] z-[2] mix-blend-screen"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <radialGradient id="crispGoldCircle" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.98" />
                <stop offset="55%" stopColor="#FFD98E" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#E6A952" stopOpacity="0.65" />
              </radialGradient>
              <filter id="leftBokehBlur" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" />
              </filter>
            </defs>

            {/* Soft dreamy bronze-gold bokeh circles on the left side of the girl (matching top-right bokeh) */}
            <g className="animate-bokeh-b" style={{ animationDelay: "0.8s" }}>
              <circle cx="95" cy="185" r="24" fill="#D99B5E" opacity="0.24" filter="url(#leftBokehBlur)" />
              <circle cx="155" cy="245" r="18" fill="#E8B278" opacity="0.22" filter="url(#leftBokehBlur)" />
              <circle cx="65" cy="315" r="20" fill="#C98A50" opacity="0.2" filter="url(#leftBokehBlur)" />
              <circle cx="130" cy="590" r="22" fill="#D99B5E" opacity="0.22" filter="url(#leftBokehBlur)" />
              <circle cx="80" cy="495" r="16" fill="#E8B278" opacity="0.2" filter="url(#leftBokehBlur)" />
            </g>

            {/* Additional static soft bronze-gold bokeh circles (non-moving, lightly softened) */}
            <g>
              <circle cx="38" cy="145" r="26" fill="#C98A50" opacity="0.18" filter="url(#leftBokehBlur)" />
              <circle cx="185" cy="135" r="19" fill="#E8B278" opacity="0.22" filter="url(#leftBokehBlur)" />
              <circle cx="235" cy="195" r="15" fill="#F2C98A" opacity="0.2" filter="url(#leftBokehBlur)" />
              <circle cx="118" cy="285" r="21" fill="#D99B5E" opacity="0.24" filter="url(#leftBokehBlur)" />
              <circle cx="42" cy="395" r="23" fill="#D99B5E" opacity="0.2" filter="url(#leftBokehBlur)" />
              <circle cx="155" cy="435" r="18" fill="#F2C98A" opacity="0.22" filter="url(#leftBokehBlur)" />
              <circle cx="32" cy="555" r="20" fill="#C98A50" opacity="0.18" filter="url(#leftBokehBlur)" />
              <circle cx="195" cy="645" r="24" fill="#E8B278" opacity="0.22" filter="url(#leftBokehBlur)" />
              <circle cx="92" cy="695" r="21" fill="#D99B5E" opacity="0.18" filter="url(#leftBokehBlur)" />
              <circle cx="172" cy="765" r="17" fill="#F2C98A" opacity="0.18" filter="url(#leftBokehBlur)" />
              <circle cx="52" cy="790" r="23" fill="#C98A50" opacity="0.16" filter="url(#leftBokehBlur)" />
            </g>

            {/* Left-of-hair crisp dynamic golden circles */}
            <g className="animate-bokeh-a">
              <circle cx="170" cy="395" r="11" fill="url(#crispGoldCircle)" opacity="0.78" />
              <circle cx="132" cy="450" r="8" fill="url(#crispGoldCircle)" opacity="0.88" />
              <circle cx="192" cy="505" r="7" fill="url(#crispGoldCircle)" opacity="0.85" />
              <circle cx="145" cy="325" r="3" fill="#FFF8DC" opacity="0.95" />
              <circle cx="188" cy="445" r="2.8" fill="#FFF8DC" opacity="0.95" />
            </g>
            <g className="animate-bokeh-b" style={{ animationDelay: "1.2s" }}>
              <circle cx="105" cy="415" r="6" fill="url(#crispGoldCircle)" opacity="0.82" />
              <circle cx="155" cy="555" r="12" fill="url(#crispGoldCircle)" opacity="0.72" />
              <circle cx="115" cy="520" r="5" fill="url(#crispGoldCircle)" opacity="0.88" />
              <circle cx="195" cy="340" r="6" fill="url(#crispGoldCircle)" opacity="0.85" />
              <circle cx="122" cy="492" r="2.5" fill="#FFE8B5" opacity="0.9" />
              <circle cx="205" cy="275" r="2.6" fill="#FFF8DC" opacity="0.9" />
            </g>

            {/* Right-of-hair crisp dynamic golden circles */}
            <g className="animate-bokeh-b" style={{ animationDelay: "0.5s" }}>
              <circle cx="780" cy="315" r="12" fill="url(#crispGoldCircle)" opacity="0.8" />
              <circle cx="818" cy="365" r="8" fill="url(#crispGoldCircle)" opacity="0.88" />
              <circle cx="835" cy="420" r="6.5" fill="url(#crispGoldCircle)" opacity="0.85" />
              <circle cx="732" cy="215" r="2.8" fill="#FFF8DC" opacity="0.95" />
              <circle cx="795" cy="285" r="3" fill="#FFF8DC" opacity="0.95" />
            </g>
            <g className="animate-bokeh-a" style={{ animationDelay: "1.8s" }}>
              <circle cx="745" cy="380" r="9.5" fill="url(#crispGoldCircle)" opacity="0.82" />
              <circle cx="765" cy="245" r="7" fill="url(#crispGoldCircle)" opacity="0.85" />
              <circle cx="810" cy="265" r="10.5" fill="url(#crispGoldCircle)" opacity="0.75" />
              <circle cx="820" cy="490" r="9" fill="url(#crispGoldCircle)" opacity="0.78" />
              <circle cx="775" cy="540" r="6.5" fill="url(#crispGoldCircle)" opacity="0.82" />
              <circle cx="845" cy="345" r="2.5" fill="#FFE8B5" opacity="0.9" />
              <circle cx="755" cy="432" r="2.8" fill="#FFF8DC" opacity="0.95" />
              <circle cx="842" cy="465" r="2.4" fill="#FFF8DC" opacity="0.9" />
            </g>
          </svg>

          <div className="relative z-10 max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center px-6 sm:px-8 lg:px-12 pt-28 pb-16">
            {/* Center-Left Editorial Typography Stack */}
            <div className="max-w-2xl flex flex-col gap-5">
              <span className="font-label text-[11px] uppercase tracking-[0.28em] text-[#E6B898]">
                Bridal · Hair · Beauty · Skin
              </span>

              <h1 className="font-display text-[3.1rem] sm:text-7xl lg:text-[5.25rem] leading-[0.96] tracking-[-0.02em] font-normal text-[#FFF8F3] text-balance">
                {content.heroHeading.includes("&")
                  ? content.heroHeading.split("&").map((part, idx, arr) => (
                    <span key={idx}>
                      {part}
                      {idx < arr.length - 1 && (
                        <span className="italic text-[#E6B898] font-normal">
                          &amp;
                        </span>
                      )}
                    </span>
                  ))
                  : content.heroHeading}
              </h1>

              <p className="font-display text-2xl sm:text-[1.75rem] leading-snug text-[#F8EFE8]/95 max-w-md font-normal">
                Look beautiful, feel{" "}
                <em className="italic text-[#E6B898]">radiant.</em>
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-3">
                <Link
                  href="/booking"
                  className="inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#F7D7BC] to-[#E3B391] text-[#1D0E09] hover:from-[#FFF8F3] hover:to-[#F7D7BC] font-label text-[11px] font-semibold uppercase tracking-[0.18em] shadow-[0_8px_30px_rgba(230,184,152,0.3)] transition-all duration-300"
                >
                  <span>{content.heroPrimaryCta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <Link
                  href="/services"
                  className="font-label text-[11px] uppercase tracking-[0.2em] text-[#FFF8F3]/85 hover:text-[#E6B898] transition-colors duration-200 px-2 py-2"
                >
                  {content.heroSecondaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Brand Introduction */}
        <section className="py-16 lg:py-20 bg-surface-container-low border-b border-outline-variant">
          <div className="max-w-4xl mx-auto px-6 lg:px-12 text-center flex flex-col items-center gap-4">
            <Reveal>
              <span className="font-label text-label-md uppercase tracking-[0.22em] text-rosewood">
                No. 77B, Manning Place • Colombo 6
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-burgundy mt-2">
                {content.introHeading}
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant mt-4 max-w-2xl mx-auto">
                {content.introBody}
              </p>
            </Reveal>
          </div>
        </section>

        {/* 3. Featured Services Across All 6 Categories */}
        <section className="py-section lg:py-section-lg bg-surface">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col gap-12">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-outline-variant pb-8">
                <div className="flex flex-col gap-2 max-w-xl">
                  <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
                    Curated Menu
                  </span>
                  <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-burgundy">
                    Signature Studio Services
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Indicative placeholder studio rates (*) in LKR, managed directly by the salon owner.
                  </p>
                </div>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 font-label text-label-lg text-deep-burgundy hover:text-oxblood border-b border-deep-burgundy pb-1 self-start md:self-auto"
                >
                  <span>View All Categories</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {featuredServices.map((srv, idx) => (
                <Reveal key={srv.id} delay={idx * 0.05}>
                  <article className="flex flex-col justify-between gap-4 group h-full">
                    <div className="flex flex-col gap-4">
                      <div className="relative h-72 overflow-hidden rounded-sm bg-surface-container-low border border-outline-variant">
                        <img
                          src={srv.mainImage}
                          alt={srv.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-deep-burgundy/90 text-warm-ivory font-label text-label-sm uppercase tracking-wider">
                          {srv.categoryName}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-headline text-headline-md text-deep-burgundy">
                          {srv.title}
                        </h3>
                        <span className="font-label text-label-md text-oxblood shrink-0 tabular-nums">
                          {formatLkr(srv.priceLkr, srv.isPlaceholderPrice)}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant line-clamp-2">
                        {srv.description}
                      </p>
                    </div>
                    <Link
                      href={`/booking?service=${encodeURIComponent(srv.id)}`}
                      className="inline-flex items-center gap-1.5 font-label text-label-md text-deep-burgundy hover:text-oxblood pt-1"
                    >
                      <span>Book • {srv.durationMinutes} mins</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 4. About the Salon */}
        <section className="py-section lg:py-section-lg bg-surface-container-low border-y border-outline-variant">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <Reveal className="lg:col-span-6">
              <div className="overflow-hidden rounded-sm border border-outline-variant">
                <img
                  src={content.aboutImageUrl}
                  alt="Charles & Grace Beauty Studio interior in Colombo 6"
                  loading="lazy"
                  className="w-full h-96 lg:h-[500px] object-cover"
                />
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-6 flex flex-col gap-6">
              <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
                The Atelier
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-burgundy">
                {content.aboutHeading}
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant leading-relaxed">
                {content.aboutBody}
              </p>
              <div className="flex flex-wrap gap-5 pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-lg transition-colors"
                >
                  <span>Our Story &amp; Team</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 font-label text-label-lg text-deep-burgundy hover:text-oxblood border-b border-deep-burgundy pb-1 self-center"
                >
                  <span>Visit No. 77B, Manning Place</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 5. Why Choose Charles & Grace */}
        <section className="py-section lg:py-section-lg bg-deep-burgundy text-warm-ivory">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col gap-12">
            <Reveal>
              <div className="flex flex-col gap-2 max-w-xl">
                <span className="font-label text-label-md uppercase tracking-widest text-champagne-gold">
                  The Studio Standard
                </span>
                <h2 className="font-display text-display-md-mobile md:text-display-md text-warm-ivory">
                  Why Choose Charles &amp; Grace
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {content.whyChooseItems.map((item, idx) => (
                <Reveal key={item.title} delay={idx * 0.06}>
                  <div className="h-full p-6 rounded-sm border border-champagne-gold/30 bg-primary-container/50 flex flex-col gap-3">
                    <span className="font-display text-headline-md text-champagne-gold tabular-nums">
                      0{idx + 1}
                    </span>
                    <h3 className="font-headline text-title-lg text-warm-ivory">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-sm text-warm-ivory/80 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Bridal Makeup Showcase & Before/After Transformation */}
        <section className="py-section lg:py-section-lg bg-surface border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal className="lg:col-span-5 flex flex-col gap-6">
              <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
                Bridal &amp; Editorial
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-burgundy">
                {content.bridalShowcaseHeading}
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant leading-relaxed">
                {content.bridalShowcaseBody}
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/booking?service=srv-signature-bridal"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-lg transition-colors"
                >
                  Book Bridal Consultation
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 font-label text-label-lg text-deep-burgundy hover:text-oxblood border-b border-deep-burgundy pb-1 self-center"
                >
                  <span>Explore Portfolio</span>
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7">
              {beforeAfterItem ? (
                <BeforeAfterSlider
                  beforeUrl={beforeAfterItem.beforeImageUrl}
                  afterUrl={beforeAfterItem.afterImageUrl}
                  title={beforeAfterItem.title}
                  caption={beforeAfterItem.caption}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <img
                    src="/images/service-bridal.jpg"
                    alt="Bridal dressing"
                    loading="lazy"
                    className="w-full h-80 object-cover rounded-sm border border-outline-variant"
                  />
                  <img
                    src="/images/service-makeup.jpg"
                    alt="Editorial makeup"
                    loading="lazy"
                    className="w-full h-80 object-cover rounded-sm border border-outline-variant"
                  />
                </div>
              )}
            </Reveal>
          </div>
        </section>

        {/* 7. Featured Gallery Preview */}
        <section className="py-section lg:py-section-lg bg-surface-container-low border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col gap-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
                  Visual Portfolio
                </span>
                <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-burgundy mt-1">
                  Featured Gallery
                </h2>
              </div>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 font-label text-label-lg text-deep-burgundy hover:text-oxblood border-b border-deep-burgundy pb-1 self-start sm:self-auto"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {galleryPreview.map((item) => (
                <Link
                  key={item.id}
                  href="/gallery"
                  className="group flex flex-col gap-3"
                >
                  <div className="h-72 overflow-hidden rounded-sm border border-outline-variant bg-surface-container">
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm uppercase tracking-wider text-rosewood">
                      {item.categoryName}
                    </span>
                    <span className="font-headline text-title-lg text-deep-burgundy">
                      {item.title}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Special Offers & Packages */}
        {offers.length > 0 && (
          <section className="py-section lg:py-section-lg bg-surface border-b border-outline-variant">
            <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col gap-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
                    Curated Packages
                  </span>
                  <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-burgundy mt-1">
                    Seasonal Offers &amp; Bridal Suites
                  </h2>
                </div>
                <Link
                  href="/offers"
                  className="inline-flex items-center gap-2 font-label text-label-lg text-deep-burgundy hover:text-oxblood border-b border-deep-burgundy pb-1 self-start sm:self-auto"
                >
                  <span>All Packages</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {offers.slice(0, 2).map((offer) => (
                  <article
                    key={offer.id}
                    className="bg-surface-container-low border border-outline-variant rounded-sm p-8 flex flex-col justify-between gap-6 hover:border-champagne-gold transition-colors"
                  >
                    <div className="flex flex-col gap-3">
                      <span className="font-label text-label-md uppercase tracking-wider text-rosewood">
                        {offer.badgeLabel} • Valid thru {offer.expiryDate}
                      </span>
                      <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                        {offer.title}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {offer.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4 pt-5 border-t border-outline-variant">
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
                        className="inline-flex items-center gap-1.5 font-label text-label-lg text-deep-burgundy hover:text-oxblood"
                      >
                        <span>Reserve</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 9. Genuine Client Reflections */}
        <section className="py-section lg:py-section-lg bg-surface-container-low border-b border-outline-variant">
          <div className="max-w-5xl mx-auto px-6 lg:px-12 flex flex-col items-center text-center gap-6">
            <div className="flex items-center gap-1 text-champagne-gold">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-5 h-5 fill-champagne-gold" />
              ))}
            </div>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-burgundy">
              Verified Client Reflections
            </h2>

            {reviewsData.reviews.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full text-left pt-2">
                {reviewsData.reviews.slice(0, 4).map((rev) => (
                  <blockquote
                    key={rev.id}
                    className="bg-surface border border-outline-variant rounded-sm p-6 flex flex-col gap-3"
                  >
                    <p className="font-body text-body-md text-on-surface">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                    <footer className="font-title text-title-md text-deep-burgundy">
                      — {rev.customerName}
                    </footer>
                  </blockquote>
                ))}
              </div>
            ) : (
              <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
                We publish only genuine, owner-verified client reflections—never fabricated testimonials. Approved reviews appear here as guests complete their appointments.
              </p>
            )}

            <Link
              href="/reviews"
              className="mt-2 font-label text-label-lg text-deep-burgundy hover:text-oxblood border-b border-deep-burgundy pb-1"
            >
              Read &amp; Share Verified Reviews
            </Link>
          </div>
        </section>

        {/* 10. Social Media / Studio Preview */}
        <section className="py-14 bg-surface border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
                Studio Journal
              </span>
              <h2 className="font-display text-headline-lg text-deep-burgundy">
                Connect with Charles &amp; Grace
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {socials.length > 0
                  ? "Follow our latest bridal dressings and seasonal studio work."
                  : "Official social channels configured by the studio owner appear here once linked in Salon Settings."}
              </p>
            </div>
            {socials.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-sm border border-deep-burgundy text-deep-burgundy hover:bg-deep-burgundy hover:text-warm-ivory font-label text-label-md transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            ) : (
              <Link
                href="/gallery"
                className="px-6 py-3 rounded-sm border border-deep-burgundy text-deep-burgundy hover:bg-deep-burgundy hover:text-warm-ivory font-label text-label-md transition-colors self-start md:self-auto"
              >
                Explore Studio Portfolio
              </Link>
            )}
          </div>
        </section>

        {/* 11. Contact, Location & Map */}
        <section className="py-section lg:py-section-lg bg-surface">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
            <div className="lg:col-span-5 flex flex-col gap-6">
              <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
                Visit Colombo 6
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-burgundy">
                {settings.studioName}
              </h2>

              <div className="flex flex-col gap-4 border-t border-outline-variant pt-5">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-oxblood shrink-0 mt-0.5" />
                  <div>
                    <p className="font-label text-label-md uppercase text-on-surface-variant">
                      Address
                    </p>
                    <p className="font-body text-body-md text-deep-burgundy">
                      {settings.address}, {settings.cityCountry}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-oxblood shrink-0 mt-0.5" />
                  <div>
                    <p className="font-label text-label-md uppercase text-on-surface-variant">
                      Telephone &amp; WhatsApp
                    </p>
                    <a
                      href={`tel:+${settings.whatsappNumber}`}
                      className="font-body text-body-md text-deep-burgundy hover:text-oxblood tabular-nums"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={`tel:+${settings.whatsappNumber}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-lg transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Studio</span>
                </a>
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-sm border border-deep-burgundy text-deep-burgundy hover:bg-deep-burgundy hover:text-warm-ivory font-label text-label-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>

              {settings.googleMapsEmbedUrl && (
                <div className="w-full h-56 rounded-sm overflow-hidden border border-outline-variant mt-2">
                  <iframe
                    title="Charles & Grace Beauty Studio Map"
                    src={settings.googleMapsEmbedUrl}
                    loading="lazy"
                    className="w-full h-full border-0"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-surface-container-low border border-outline-variant rounded-sm p-6 sm:p-10">
              <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                Send an Inquiry
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant mt-1 mb-8">
                For bridal date checks, private group bookings, or consultations.
              </p>
              <InquiryForm />
            </div>
          </div>
        </section>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
