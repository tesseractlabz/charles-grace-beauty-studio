import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const cormorant = localFont({
  src: [
    {
      path: "./fonts/cormorant-garamond-normal.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "./fonts/cormorant-garamond-italic.woff2",
      weight: "400 600",
      style: "italic",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = localFont({
  src: [
    {
      path: "./fonts/manrope-normal.woff2",
      weight: "400 700",
      style: "normal",
    },
  ],
  variable: "--font-manrope",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Charles & Grace Beauty Studio — Luxury Bridal & Beauty Salon, Colombo 6",
    template: "%s | Charles & Grace Beauty Studio",
  },
  description:
    "Bespoke bridal artistry, restorative hair rituals, refined skin care, and nail craftsmanship at No. 77B, Manning Place, Wellawatte, Colombo 6, Sri Lanka.",
  keywords: [
    "Charles & Grace Beauty Studio",
    "luxury beauty salon Colombo 6",
    "bridal makeup Wellawatte",
    "Sri Lanka bridal dressing",
    "Manning Place salon",
    "Priyanka Charles",
  ],
  openGraph: {
    type: "website",
    locale: "en_LK",
    url: siteUrl,
    siteName: "Charles & Grace Beauty Studio",
    title: "Charles & Grace Beauty Studio — Beauty, Defined by Elegance.",
    description:
      "A private Dubai-inspired luxury beauty atelier in Wellawatte, Colombo 6. Book bridal, hair, skin, and nail appointments online.",
    images: [
      {
        url: "/images/hero-bridal.jpg",
        width: 1600,
        height: 1066,
        alt: "Charles & Grace Beauty Studio — Colombo 6",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Charles & Grace Beauty Studio",
    description: "Luxury Bridal & Beauty Salon in Wellawatte, Colombo 6.",
    images: ["/images/hero-bridal.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased selection:bg-deep-burgundy selection:text-warm-ivory">
        {children}
      </body>
    </html>
  );
}
