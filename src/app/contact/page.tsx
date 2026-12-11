import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { InquiryForm } from "@/components/InquiryForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Location",
  description:
    "Visit Charles & Grace Beauty Studio at No. 77B, Manning Place, Wellawatte, Colombo 6. Call 077 625 8462 or message us on WhatsApp.",
};

export default async function ContactPage() {
  const settings = await db.getSiteSettings();
  const socials = [
    { label: "Instagram", url: settings.instagramUrl },
    { label: "Facebook", url: settings.facebookUrl },
    { label: "TikTok", url: settings.tiktokUrl },
    { label: "YouTube", url: settings.youtubeUrl },
  ].filter((s) => s.url && s.url.trim().length > 0);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col gap-14">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
              Wellawatte • Colombo 6
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-deep-burgundy">
              Visit the Studio
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Reach our concierge team by phone, WhatsApp, or email for bridal inquiries, consultations, and private bookings.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-7 flex flex-col gap-5">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-oxblood shrink-0 mt-0.5" />
                  <div>
                    <p className="font-label text-label-md uppercase text-on-surface-variant">
                      Studio Address
                    </p>
                    <p className="font-body text-body-md text-deep-burgundy mt-0.5">
                      {settings.studioName}
                      <br />
                      {settings.address}, {settings.cityCountry}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-oxblood shrink-0 mt-0.5" />
                  <div>
                    <p className="font-label text-label-md uppercase text-on-surface-variant">
                      Phone &amp; WhatsApp
                    </p>
                    <a
                      href={`tel:+${settings.whatsappNumber}`}
                      className="font-body text-body-md text-deep-burgundy hover:text-oxblood tabular-nums mt-0.5 inline-block"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-oxblood shrink-0 mt-0.5" />
                  <div>
                    <p className="font-label text-label-md uppercase text-on-surface-variant">
                      Email
                    </p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="font-body text-body-md text-deep-burgundy hover:text-oxblood mt-0.5 inline-block break-all"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-oxblood shrink-0 mt-0.5" />
                  <div>
                    <p className="font-label text-label-md uppercase text-on-surface-variant">
                      Business Hours (Asia/Colombo)
                    </p>
                    <ul className="mt-1 flex flex-col gap-1 font-body text-body-sm text-on-surface-variant tabular-nums">
                      {settings.businessHours.map((h) => (
                        <li key={h.day}>
                          <strong className="text-deep-burgundy">{h.day}:</strong>{" "}
                          {h.hours}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={`tel:+${settings.whatsappNumber}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-md transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Click to Call</span>
                  </a>
                  <a
                    href={`https://wa.me/${settings.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-sm border border-deep-burgundy text-deep-burgundy hover:bg-deep-burgundy hover:text-warm-ivory font-label text-label-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Studio</span>
                  </a>
                </div>

                {socials.length > 0 && (
                  <div className="border-t border-outline-variant pt-4 flex flex-wrap gap-2">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-1.5 rounded-sm border border-outline-variant text-deep-burgundy hover:border-deep-burgundy font-label text-label-sm uppercase"
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-8">
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-6 sm:p-8">
                <h2 className="font-headline text-headline-lg text-deep-burgundy">
                  Send Us a Message
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1 mb-6">
                  Messages are delivered directly to the owner console for prompt follow-up.
                </p>
                <InquiryForm />
              </div>

              {settings.googleMapsEmbedUrl && (
                <div className="w-full h-80 rounded-sm overflow-hidden border border-outline-variant">
                  <iframe
                    title="Charles & Grace Beauty Studio — Google Maps"
                    src={settings.googleMapsEmbedUrl}
                    loading="lazy"
                    className="w-full h-full border-0"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
