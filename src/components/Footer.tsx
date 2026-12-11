import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

export function Footer({ settings }: { settings: SiteSettings }) {
  const socials = [
    { label: "Instagram", url: settings.instagramUrl },
    { label: "Facebook", url: settings.facebookUrl },
    { label: "TikTok", url: settings.tiktokUrl },
    { label: "YouTube", url: settings.youtubeUrl },
  ].filter((s) => s.url && s.url.trim().length > 0);

  return (
    <footer className="bg-deep-burgundy text-warm-ivory border-t border-champagne-gold/30">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        {/* Brand */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full border border-champagne-gold flex items-center justify-center bg-primary-container font-display text-lg text-champagne-gold">
              C&amp;G
            </span>
            <div className="flex flex-col">
              <span className="font-display text-xl text-warm-ivory leading-tight">
                {settings.studioName}
              </span>
              <span className="font-label text-[10px] uppercase tracking-[0.2em] text-champagne-gold">
                Colombo 6 • Sri Lanka
              </span>
            </div>
          </div>
          <p className="font-body text-body-sm text-warm-ivory/80 leading-relaxed">
            A private Dubai-inspired sanctuary for bridal artistry, restorative hair rituals, and clinical skin and nail care.
          </p>
        </div>

        {/* Navigation */}
        <div className="flex flex-col gap-3">
          <h3 className="font-label text-label-md uppercase tracking-widest text-champagne-gold">
            Studio Pages
          </h3>
          <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 font-body text-body-sm">
            <Link href="/about" className="text-warm-ivory/85 hover:text-champagne-gold transition-colors">
              About Us
            </Link>
            <Link href="/services" className="text-warm-ivory/85 hover:text-champagne-gold transition-colors">
              Services
            </Link>
            <Link href="/gallery" className="text-warm-ivory/85 hover:text-champagne-gold transition-colors">
              Gallery
            </Link>
            <Link href="/booking" className="text-warm-ivory/85 hover:text-champagne-gold transition-colors">
              Book Online
            </Link>
            <Link href="/offers" className="text-warm-ivory/85 hover:text-champagne-gold transition-colors">
              Offers
            </Link>
            <Link href="/reviews" className="text-warm-ivory/85 hover:text-champagne-gold transition-colors">
              Reviews
            </Link>
            <Link href="/contact" className="text-warm-ivory/85 hover:text-champagne-gold transition-colors">
              Contact
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-champagne-gold hover:text-warm-ivory transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Owner Portal</span>
            </Link>
          </div>
        </div>

        {/* Hours */}
        <div className="flex flex-col gap-3">
          <h3 className="font-label text-label-md uppercase tracking-widest text-champagne-gold">
            Studio Hours (Asia/Colombo)
          </h3>
          <ul className="flex flex-col gap-2 font-body text-body-sm text-warm-ivory/85 tabular-nums">
            {settings.businessHours.map((item) => (
              <li key={item.day} className="flex flex-col">
                <span className="text-warm-ivory font-medium">{item.day}</span>
                <span className="text-warm-ivory/75">{item.hours}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div className="flex flex-col gap-3">
          <h3 className="font-label text-label-md uppercase tracking-widest text-champagne-gold">
            Visit &amp; Contact
          </h3>
          <div className="flex flex-col gap-3 font-body text-body-sm text-warm-ivory/85">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-champagne-gold shrink-0 mt-0.5" />
              <span>
                {settings.address}, {settings.cityCountry}
              </span>
            </div>
            <a
              href={`tel:+${settings.whatsappNumber}`}
              className="flex items-center gap-2.5 hover:text-champagne-gold transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4 text-champagne-gold shrink-0" />
              <span>{settings.phone}</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-2.5 hover:text-champagne-gold transition-colors break-all"
            >
              <Mail className="w-4 h-4 text-champagne-gold shrink-0" />
              <span>{settings.email}</span>
            </a>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 rounded-sm border border-champagne-gold/40 text-xs font-label text-champagne-gold hover:bg-champagne-gold hover:text-on-accent transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-champagne-gold/20 py-5 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-body text-warm-ivory/65">
          <span>
            &copy; {new Date().getFullYear()} {settings.studioName}. All rights reserved.
          </span>
          <span>No. 77B, Manning Place, Wellawatte, Colombo 6, Sri Lanka</span>
        </div>
      </div>
    </footer>
  );
}
