"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/offers", label: "Offers" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({
  transparentOverHero = false,
}: {
  transparentOverHero?: boolean;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isTransparent = transparentOverHero && !scrolled && !mobileOpen;

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        isTransparent
          ? "bg-transparent border-b border-transparent"
          : "bg-[#1D0E09]/95 backdrop-blur-md border-b border-[#E6B898]/30 shadow-md"
      )}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-20 flex items-center justify-between gap-4">
        {/* Left: Crowned CG Monogram & Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-3.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC06E] rounded-sm"
        >
          <span className="w-11 h-12 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <svg
              aria-hidden="true"
              viewBox="0 0 100 112"
              fill="none"
              className="w-10 h-11"
            >
              <defs>
                <linearGradient id="cgGoldGrad" x1="12" y1="6" x2="88" y2="104" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF0A8" />
                  <stop offset="30%" stopColor="#EAC66B" />
                  <stop offset="65%" stopColor="#C49238" />
                  <stop offset="100%" stopColor="#F5D77F" />
                </linearGradient>
              </defs>
              {/* 3-petal lotus crown */}
              <path
                d="M50 4 C54 12 55 19 50 26 C45 19 46 12 50 4 Z"
                fill="url(#cgGoldGrad)"
              />
              <path
                d="M31 12 C38 14 44 19 46 27 C39 25 34 20 31 12 Z"
                fill="url(#cgGoldGrad)"
              />
              <path
                d="M69 12 C62 14 56 19 54 27 C61 25 66 20 69 12 Z"
                fill="url(#cgGoldGrad)"
              />
              {/* Outer serif C (thick left spine, tapered arms, crisp top serif) */}
              <path
                d="M72 34 L72 44 C66 36 57 33 48 34 C31 36 22 50 23 68 C24 85 35 97 51 98 C62 98 70 92 76 82 L78 84 C71 97 60 104 46 103 C24 102 10 86 10 66 C10 44 26 29 48 29 C58 29 66 31 72 34 Z"
                fill="url(#cgGoldGrad)"
              />
              {/* Inner serif G (nested inside C with crossbar & serif foot) */}
              <path
                d="M73 45 L73 54 C68 47 61 44 53 45 C40 47 34 56 35 68 C36 79 44 87 55 87 C61 87 65 85 67 82 L67 71 L58 71 L58 68 L79 68 L79 71 L75 71 L75 84 C69 90 61 92 52 92 C36 92 25 81 25 67 C25 52 37 41 54 41 C62 41 68 43 73 45 Z"
                fill="url(#cgGoldGrad)"
              />
            </svg>
          </span>
          <span className="flex flex-col items-center">
            <span className="font-display text-base sm:text-[19px] font-semibold uppercase tracking-[0.12em] text-[#DFC06E] leading-none">
              Charles &amp; Grace
            </span>
            <span className="flex items-center gap-2 mt-1.5">
              <span className="h-[1px] w-4 bg-warm-ivory/60" />
              <span className="font-label text-[9px] text-warm-ivory/90 uppercase tracking-[0.26em] leading-none">
                Beauty Studio
              </span>
              <span className="h-[1px] w-4 bg-warm-ivory/60" />
            </span>
          </span>
        </Link>

        {/* Center: Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "font-label text-label-lg relative py-1 transition-colors duration-200",
                  active
                    ? "text-champagne-gold"
                    : "text-warm-ivory/90 hover:text-champagne-gold"
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[1px] bg-champagne-gold" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Book Appointment CTA & Mobile Hamburger */}
        <div className="flex items-center gap-3">
          <Link
            href="/booking"
            className={cn(
              "hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-full font-label text-xs uppercase tracking-[0.14em] transition-all duration-200 border",
              isTransparent
                ? "bg-[#F7D7BC] text-[#1D0E09] border-[#F7D7BC] hover:bg-[#FFF8F3] hover:border-[#FFF8F3]"
                : "bg-[#E6B898] text-[#1D0E09] border-[#E6B898] hover:bg-[#FFF8F3] hover:text-[#1D0E09]"
            )}
          >
            Book Appointment
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm border border-champagne-gold/50 text-warm-ivory hover:bg-oxblood/60 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-deep-burgundy border-t border-champagne-gold/25"
          >
            <nav
              aria-label="Mobile Navigation"
              className="px-6 py-6 flex flex-col gap-1"
            >
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "py-3 px-2 border-b border-champagne-gold/15 font-label text-label-lg transition-colors",
                      active ? "text-champagne-gold" : "text-warm-ivory"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/booking"
                onClick={() => setMobileOpen(false)}
                className="mt-5 inline-flex items-center justify-center py-3.5 px-6 rounded-sm bg-champagne-gold text-on-accent font-label text-label-lg hover:bg-warm-ivory transition-colors"
              >
                Book Appointment
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
