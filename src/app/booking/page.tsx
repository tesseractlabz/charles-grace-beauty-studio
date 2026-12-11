import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getColomboToday } from "@/lib/colombo-time";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BookingWizard } from "@/components/BookingWizard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Appointment",
  description:
    "Reserve your bridal, hair, skin, or nail appointment online at Charles & Grace Beauty Studio in Colombo 6. Instant slot validation in Sri Lanka time.",
};

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const params = await searchParams;
  const [services, staff, settings] = await Promise.all([
    db.getServices(),
    db.getStaff(true),
    db.getSiteSettings(),
  ]);
  const colomboToday = getColomboToday();

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
              {settings.bookingAutoConfirm
                ? "Instant Confirmation Available"
                : "Owner Approval Booking"}{" "}
              • Sri Lanka Time
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-md text-deep-burgundy">
              Reserve Your Appointment
            </h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-2xl">
              Select your treatment, specialist, and preferred time at No. 77B, Manning Place, Colombo 6. Payment is collected at the studio.
            </p>
          </div>

          <BookingWizard
            services={services}
            staff={staff}
            initialServiceId={params.service}
            colomboToday={colomboToday}
          />
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
