import { redirect } from "next/navigation";
import { getOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { OwnerDashboard } from "@/components/OwnerDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getOwnerSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [
    overviewData,
    appointments,
    categories,
    services,
    staff,
    staffAvailability,
    holidays,
    galleryCategories,
    gallery,
    reviewsData,
    offers,
    homepage,
    settings,
    inquiries,
    notifications,
  ] = await Promise.all([
    db.getDashboardOverview(),
    db.getAppointments(),
    db.getServiceCategories(),
    db.getServices({ includeUnavailable: true }),
    db.getStaff(false),
    db.getStaffAvailability(),
    db.getHolidays(),
    db.getGalleryCategories(),
    db.getGallery(),
    db.getReviews({ includeAll: true }),
    db.getOffers({ activeOnly: false }),
    db.getHomepageContent(),
    db.getSiteSettings(),
    db.getInquiries(),
    db.getNotifications(),
  ]);

  const integrations = db.getIntegrationStatus();

  return (
    <OwnerDashboard
      user={session}
      initialOverview={overviewData}
      initialAppointments={appointments}
      categories={categories}
      initialServices={services}
      initialStaff={staff}
      initialStaffAvailability={staffAvailability}
      initialHolidays={holidays}
      initialGalleryCategories={galleryCategories}
      initialGallery={gallery}
      initialReviews={reviewsData.reviews}
      initialOffers={offers}
      initialHomepage={homepage}
      initialSettings={settings}
      initialInquiries={inquiries}
      initialNotifications={notifications}
      integrations={integrations}
    />
  );
}
