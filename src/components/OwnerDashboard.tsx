"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Scissors,
  Settings,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { format12HourTime, formatLkr } from "@/lib/colombo-time";
import type { OwnerSession } from "@/lib/auth";
import type {
  Appointment,
  AppointmentStatus,
  GalleryCategory,
  GalleryItem,
  HomepageContent,
  Inquiry,
  IntegrationStatus,
  NotificationLog,
  Offer,
  Review,
  ReviewStatus,
  SalonHoliday,
  Service,
  ServiceCategory,
  SiteSettings,
  StaffAvailability,
  StaffMember,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type OwnerTab =
  | "overview"
  | "bookings"
  | "services"
  | "gallery"
  | "content"
  | "offers"
  | "reviews"
  | "settings";

interface OverviewStats {
  todayColombo: string;
  totalBookings: number;
  todaysBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  activeServices: number;
  totalServices: number;
  galleryCount: number;
  totalReviews: number;
  pendingReviews: number;
  averageRating: number;
  newInquiries: number;
}

export function OwnerDashboard({
  user,
  initialOverview,
  initialAppointments,
  categories,
  initialServices,
  initialStaff,
  initialStaffAvailability = [],
  initialHolidays,
  initialGalleryCategories,
  initialGallery,
  initialReviews,
  initialOffers,
  initialHomepage,
  initialSettings,
  initialInquiries,
  initialNotifications,
  integrations,
}: {
  user: OwnerSession;
  initialOverview: OverviewStats;
  initialAppointments: Appointment[];
  categories: ServiceCategory[];
  initialServices: Service[];
  initialStaff: StaffMember[];
  initialStaffAvailability?: StaffAvailability[];
  initialHolidays: SalonHoliday[];
  initialGalleryCategories: GalleryCategory[];
  initialGallery: GalleryItem[];
  initialReviews: Review[];
  initialOffers: Offer[];
  initialHomepage: HomepageContent;
  initialSettings: SiteSettings;
  initialInquiries: Inquiry[];
  initialNotifications: NotificationLog[];
  integrations: IntegrationStatus;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<OwnerTab>("overview");
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(
    null
  );

  // Live state mirrors
  const [overview, setOverview] = useState(initialOverview);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [services, setServices] = useState(initialServices);
  const [staff, setStaff] = useState(initialStaff);
  const [holidays, setHolidays] = useState(initialHolidays);
  const [galleryCategories, setGalleryCategories] = useState(
    initialGalleryCategories
  );
  const [gallery, setGallery] = useState(initialGallery);
  const [reviews, setReviews] = useState(initialReviews);
  const [offers, setOffers] = useState(initialOffers);
  const [homepage, setHomepage] = useState(initialHomepage);
  const [settings, setSettings] = useState(initialSettings);
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [notifications, setNotifications] = useState(initialNotifications);

  // Filters & Forms
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>("all");
  const [bookingDateFilter, setBookingDateFilter] = useState<string>("");
  const [bookingSearch, setBookingSearch] = useState<string>("");
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [reschedDate, setReschedDate] = useState("");
  const [reschedTime, setReschedTime] = useState("");
  const [reschedStaffId, setReschedStaffId] = useState("");
  const [reschedPaymentStatus, setReschedPaymentStatus] =
    useState<Appointment["paymentStatus"]>("pay_at_studio");
  const [reschedNotes, setReschedNotes] = useState("");

  // Service Form
  const [showNewService, setShowNewService] = useState(false);
  const [srvForm, setSrvForm] = useState({
    categoryId: categories[0]?.id || "cat-bridal",
    title: "",
    description: "",
    priceLkr: "15000",
    durationMinutes: "60",
    mainImage: "/images/service-bridal.jpg",
    isFeatured: false,
  });
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceEditDraft, setServiceEditDraft] = useState<{
    categoryId: string;
    title: string;
    description: string;
    durationMinutes: string;
    isPlaceholderPrice: boolean;
    additionalImages: string[];
  } | null>(null);
  const [servicePriceDrafts, setServicePriceDrafts] = useState<
    Record<string, string>
  >({});

  // Gallery Form
  const [galTitle, setGalTitle] = useState("");
  const [galCaption, setGalCaption] = useState("");
  const [galCatId, setGalCatId] = useState(
    galleryCategories[0]?.id || "gcat-bridal"
  );
  const [galFeatured, setGalFeatured] = useState(false);
  const [galIsBeforeAfter, setGalIsBeforeAfter] = useState(false);
  const [galBeforeUrl, setGalBeforeUrl] = useState("");
  const [galAfterUrl, setGalAfterUrl] = useState("");
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galEditDraft, setGalEditDraft] = useState<{
    categoryId: string;
    title: string;
    caption: string;
    isFeatured: boolean;
  } | null>(null);
  const [newGalCatName, setNewGalCatName] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Offer Form
  const [showNewOffer, setShowNewOffer] = useState(false);
  const [offerForm, setOfferForm] = useState({
    title: "",
    badgeLabel: "Seasonal Offer",
    description: "",
    originalPriceLkr: "50000",
    offerPriceLkr: "42000",
    startDate: overview.todayColombo,
    expiryDate: "2027-06-30",
    imageUrl: "/images/service-bridal.jpg",
    linkedServiceId: "",
  });
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [offerEditDraft, setOfferEditDraft] = useState<{
    title: string;
    badgeLabel: string;
    description: string;
    originalPriceLkr: string;
    offerPriceLkr: string;
    startDate: string;
    expiryDate: string;
    imageUrl: string;
    linkedServiceId: string;
  } | null>(null);

  // Staff, Availability & Holiday Forms
  const [staffAvailability, setStaffAvailability] = useState(
    initialStaffAvailability
  );
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [staffEditDraft, setStaffEditDraft] = useState<{
    name: string;
    roleTitle: string;
    specialty: string;
    bio: string;
    phone: string;
    avatarUrl: string;
  } | null>(null);
  const [scheduleStaffId, setScheduleStaffId] = useState<string | null>(null);
  const [scheduleDraft, setScheduleDraft] = useState<StaffAvailability[]>([]);
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffRole, setNewStaffRole] = useState("");
  const [newStaffSpecialty, setNewStaffSpecialty] = useState("");
  const [newHolidayDate, setNewHolidayDate] = useState("");
  const [newHolidayTitle, setNewHolidayTitle] = useState("");

  function notify(text: string, isError = false) {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 4000);
  }

  async function refreshOverview() {
    const res = await fetch("/api/dashboard/overview");
    if (res.ok) {
      const data = await res.json();
      setOverview(data.overview);
      setNotifications(data.notifications);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function uploadFile(file: File): Promise<{
    url: string;
    thumbnailUrl: string;
    mediaType: "image" | "video";
  } | null> {
    setUploadingMedia(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Upload failed.", true);
        return null;
      }
      return data;
    } catch {
      notify("Upload error.", true);
      return null;
    } finally {
      setUploadingMedia(false);
    }
  }

  // Booking actions
  async function updateBooking(
    id: string,
    payload: Partial<{
      status: AppointmentStatus;
      paymentStatus: Appointment["paymentStatus"];
      appointmentDate: string;
      startTime: string;
      staffId: string;
      notes: string;
    }>
  ) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Unable to update appointment.", true);
      return;
    }
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? data.appointment : a))
    );
    setEditingBookingId(null);
    notify("Appointment updated.");
    void refreshOverview();
  }

  // Service actions
  async function handleCreateService(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: srvForm.categoryId,
        title: srvForm.title,
        description: srvForm.description,
        priceLkr: Number(srvForm.priceLkr),
        durationMinutes: Number(srvForm.durationMinutes),
        mainImage: srvForm.mainImage,
        isFeatured: srvForm.isFeatured,
        isPlaceholderPrice: true,
        isAvailable: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to add service.", true);
      return;
    }
    setServices((prev) => [data.service, ...prev]);
    setShowNewService(false);
    setSrvForm({
      ...srvForm,
      title: "",
      description: "",
    });
    notify("New service added.");
    void refreshOverview();
  }

  async function handleUpdateService(
    id: string,
    updates: Partial<Service>
  ) {
    const res = await fetch(`/api/services/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to update service.", true);
      return;
    }
    setServices((prev) =>
      prev.map((s) => (s.id === id ? data.service : s))
    );
    setEditingServiceId(null);
    notify("Service updated.");
    void refreshOverview();
  }

  async function handleDeleteService(id: string) {
    const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      notify("Unable to delete service.", true);
      return;
    }
    if (data.archived) {
      setServices((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, isAvailable: false, isFeatured: false } : s
        )
      );
      notify("Service has existing bookings, so it was deactivated.");
    } else {
      setServices((prev) => prev.filter((s) => s.id !== id));
      notify("Service deleted.");
    }
    void refreshOverview();
  }

  // Gallery actions
  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await uploadFile(file);
    if (!uploaded) return;

    const title =
      galTitle.trim() || file.name.replace(/\.[^/.]+$/, "").slice(0, 60);
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: galCatId,
        title,
        caption: galCaption,
        mediaType: uploaded.mediaType,
        mediaUrl: uploaded.url,
        thumbnailUrl: uploaded.thumbnailUrl,
        isFeatured: galFeatured,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to save gallery item.", true);
      return;
    }
    setGallery((prev) => [data.item, ...prev]);
    setGalTitle("");
    setGalCaption("");
    notify("Media uploaded to gallery.");
    void refreshOverview();
  }

  async function handleReplaceGalleryImage(
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await uploadFile(file);
    if (!uploaded) return;
    const res = await fetch(`/api/gallery/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mediaUrl: uploaded.url,
        thumbnailUrl: uploaded.thumbnailUrl,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setGallery((prev) => prev.map((g) => (g.id === id ? data.item : g)));
      notify("Media replaced.");
    }
  }

  async function handleMoveGallery(index: number, dir: -1 | 1) {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= gallery.length) return;
    const next = [...gallery];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    setGallery(next);
    await fetch("/api/gallery/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((g) => g.id) }),
    });
    notify("Gallery order saved.");
  }

  async function handleDeleteGallery(id: string) {
    const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      setGallery((prev) => prev.filter((g) => g.id !== id));
      notify("Media removed.");
      void refreshOverview();
    }
  }

  async function handleAddGalleryCategory() {
    if (newGalCatName.trim().length < 2) return;
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newCategoryName: newGalCatName }),
    });
    const data = await res.json();
    if (res.ok) {
      setGalleryCategories((prev) => [...prev, data.category]);
      setNewGalCatName("");
      notify("Gallery category added.");
    }
  }

  async function handleCreateBeforeAfter(e: React.FormEvent) {
    e.preventDefault();
    if (!galBeforeUrl || !galAfterUrl) {
      notify("Please upload both Before and After photos.", true);
      return;
    }
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: galCatId,
        title: galTitle.trim() || "Before & After Transformation",
        caption: galCaption,
        mediaType: "image",
        mediaUrl: galAfterUrl,
        thumbnailUrl: galAfterUrl,
        isBeforeAfter: true,
        beforeImageUrl: galBeforeUrl,
        afterImageUrl: galAfterUrl,
        isFeatured: galFeatured,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to save transformation.", true);
      return;
    }
    setGallery((prev) => [data.item, ...prev]);
    setGalTitle("");
    setGalCaption("");
    setGalBeforeUrl("");
    setGalAfterUrl("");
    setGalIsBeforeAfter(false);
    notify("Before/After transformation published.");
    void refreshOverview();
  }

  async function handleSaveGalleryEdit(id: string) {
    if (!galEditDraft) return;
    const res = await fetch(`/api/gallery/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(galEditDraft),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to update gallery item.", true);
      return;
    }
    setGallery((prev) => prev.map((g) => (g.id === id ? data.item : g)));
    setEditingGalleryId(null);
    setGalEditDraft(null);
    notify("Gallery item updated.");
  }

  // Homepage & About save
  async function handleSaveHomepage(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(homepage),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to save homepage content.", true);
      return;
    }
    setHomepage(data.content);
    notify("Homepage & About content published.");
  }

  // Offers
  async function handleCreateOffer(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...offerForm,
        originalPriceLkr: Number(offerForm.originalPriceLkr),
        offerPriceLkr: Number(offerForm.offerPriceLkr),
        linkedServiceId: offerForm.linkedServiceId || null,
        isActive: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to create offer.", true);
      return;
    }
    setOffers((prev) => [data.offer, ...prev]);
    setShowNewOffer(false);
    setOfferForm({ ...offerForm, title: "", description: "", linkedServiceId: "" });
    notify("Offer published.");
  }

  async function handleUpdateOffer(id: string) {
    if (!offerEditDraft) return;
    const res = await fetch(`/api/offers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: offerEditDraft.title,
        badgeLabel: offerEditDraft.badgeLabel,
        description: offerEditDraft.description,
        originalPriceLkr: Number(offerEditDraft.originalPriceLkr),
        offerPriceLkr: Number(offerEditDraft.offerPriceLkr),
        startDate: offerEditDraft.startDate,
        expiryDate: offerEditDraft.expiryDate,
        imageUrl: offerEditDraft.imageUrl,
        linkedServiceId: offerEditDraft.linkedServiceId || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to update offer.", true);
      return;
    }
    setOffers((prev) => prev.map((o) => (o.id === id ? data.offer : o)));
    setEditingOfferId(null);
    setOfferEditDraft(null);
    notify("Offer updated.");
  }

  async function toggleOfferActive(offer: Offer) {
    const res = await fetch(`/api/offers/${offer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !offer.isActive }),
    });
    const data = await res.json();
    if (res.ok) {
      setOffers((prev) => prev.map((o) => (o.id === offer.id ? data.offer : o)));
      notify(data.offer.isActive ? "Offer published." : "Offer unpublished.");
    }
  }

  async function deleteOffer(id: string) {
    const res = await fetch(`/api/offers/${id}`, { method: "DELETE" });
    if (res.ok) {
      setOffers((prev) => prev.filter((o) => o.id !== id));
      notify("Offer deleted.");
    }
  }

  // Reviews
  async function moderateReview(
    id: string,
    status: ReviewStatus,
    isFeatured?: boolean
  ) {
    const res = await fetch(`/api/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, isFeatured }),
    });
    const data = await res.json();
    if (res.ok) {
      setReviews((prev) => prev.map((r) => (r.id === id ? data.review : r)));
      notify(
        typeof isFeatured === "boolean"
          ? isFeatured
            ? "Review featured."
            : "Review unfeatured."
          : `Review marked ${status}.`
      );
      void refreshOverview();
    }
  }

  async function deleteReview(id: string) {
    const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      notify("Review deleted.");
      void refreshOverview();
    }
  }

  // Settings, Staff, Holidays, Inquiries
  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Unable to save settings.", true);
      return;
    }
    setSettings(data.settings);
    notify("Salon settings saved.");
  }

  async function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newStaffName,
        roleTitle: newStaffRole,
        specialty: newStaffSpecialty,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setStaff((prev) => [...prev, data.staff]);
      const avlRes = await fetch(`/api/staff/${data.staff.id}/availability`);
      if (avlRes.ok) {
        const avlData = await avlRes.json();
        setStaffAvailability((prev) => [...prev, ...(avlData.availability || [])]);
      }
      setNewStaffName("");
      setNewStaffRole("");
      setNewStaffSpecialty("");
      notify("Specialist added.");
    }
  }

  async function toggleStaffActive(member: StaffMember) {
    const res = await fetch(`/api/staff/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !member.isActive }),
    });
    const data = await res.json();
    if (res.ok) {
      setStaff((prev) => prev.map((s) => (s.id === member.id ? data.staff : s)));
      notify("Specialist updated.");
    }
  }

  async function handleSaveStaffDetails(id: string) {
    if (!staffEditDraft) return;
    const res = await fetch(`/api/staff/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(staffEditDraft),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to update specialist.", true);
      return;
    }
    setStaff((prev) => prev.map((s) => (s.id === id ? data.staff : s)));
    setEditingStaffId(null);
    setStaffEditDraft(null);
    notify("Specialist profile saved.");
  }

  function openStaffSchedule(memberId: string) {
    if (scheduleStaffId === memberId) {
      setScheduleStaffId(null);
      return;
    }
    const existing = staffAvailability.filter((a) => a.staffId === memberId);
    const fullWeek: StaffAvailability[] = [0, 1, 2, 3, 4, 5, 6].map((d) => {
      const found = existing.find((a) => a.dayOfWeek === d);
      return (
        found || {
          id: `avl-${memberId}-${d}`,
          staffId: memberId,
          dayOfWeek: d,
          startTime: "09:30",
          endTime: "19:30",
          isWorking: d !== 1,
        }
      );
    });
    setScheduleDraft(fullWeek);
    setScheduleStaffId(memberId);
  }

  async function handleSaveStaffSchedule(memberId: string) {
    const res = await fetch(`/api/staff/${memberId}/availability`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        days: scheduleDraft.map((d) => ({
          dayOfWeek: d.dayOfWeek,
          startTime: d.startTime,
          endTime: d.endTime,
          isWorking: d.isWorking,
        })),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to save schedule.", true);
      return;
    }
    setStaffAvailability((prev) => [
      ...prev.filter((a) => a.staffId !== memberId),
      ...(data.availability || []),
    ]);
    setScheduleStaffId(null);
    notify("Specialist weekly hours saved.");
  }

  async function handleAddHoliday(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/holidays", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        holidayDate: newHolidayDate,
        title: newHolidayTitle,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to add holiday.", true);
      return;
    }
    setHolidays((prev) => [...prev, data.holiday]);
    setNewHolidayDate("");
    setNewHolidayTitle("");
    notify("Holiday added to booking calendar.");
  }

  async function handleDeleteHoliday(id: string) {
    const res = await fetch(`/api/holidays/${id}`, { method: "DELETE" });
    if (res.ok) {
      setHolidays((prev) => prev.filter((h) => h.id !== id));
      notify("Holiday removed.");
    }
  }

  async function updateInquiry(id: string, status: Inquiry["status"]) {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status } : i))
      );
      void refreshOverview();
    }
  }

  const filteredAppointments = appointments.filter((a) => {
    if (bookingStatusFilter !== "all" && a.status !== bookingStatusFilter) {
      return false;
    }
    if (bookingDateFilter && a.appointmentDate !== bookingDateFilter) {
      return false;
    }
    if (bookingSearch.trim()) {
      const q = bookingSearch.trim().toLowerCase();
      const hit =
        a.bookingRef.toLowerCase().includes(q) ||
        a.customerName.toLowerCase().includes(q) ||
        a.customerPhone.toLowerCase().includes(q) ||
        a.customerEmail.toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const navItems: { id: OwnerTab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: "bookings", label: "Bookings", icon: <Calendar className="w-5 h-5" /> },
    { id: "services", label: "Services", icon: <Scissors className="w-5 h-5" /> },
    { id: "gallery", label: "Gallery", icon: <ImagePlus className="w-5 h-5" /> },
    { id: "content", label: "Homepage", icon: <Sparkles className="w-5 h-5" /> },
    { id: "offers", label: "Offers", icon: <Tag className="w-5 h-5" /> },
    { id: "reviews", label: "Reviews", icon: <Star className="w-5 h-5" /> },
    { id: "settings", label: "Settings", icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col pb-24 lg:pb-12">
      {/* Top Owner Header */}
      <header className="sticky top-0 z-40 bg-deep-burgundy text-warm-ivory border-b border-champagne-gold/30 px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-full border border-champagne-gold flex items-center justify-center bg-primary-container text-champagne-gold font-display text-base">
            C&amp;G
          </span>
          <div className="flex flex-col">
            <span className="font-title text-title-md text-warm-ivory leading-tight">
              Owner Console
            </span>
            <span className="font-label text-[11px] text-champagne-gold">
              {user.fullName}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {integrations.directus.configured && integrations.directus.url && (
            <a
              href={integrations.directus.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-champagne-gold/50 text-champagne-gold text-xs font-label hover:bg-oxblood"
            >
              <span>Directus Studio</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-champagne-gold/60 text-warm-ivory font-label text-label-md hover:bg-oxblood"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Live Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-oxblood text-warm-ivory hover:bg-primary-container font-label text-label-md cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={cn(
            "fixed top-20 right-4 z-50 px-5 py-3 rounded-sm shadow-lg font-label text-label-md border",
            toast.isError
              ? "bg-error text-white border-white/20"
              : "bg-deep-burgundy text-warm-ivory border-champagne-gold"
          )}
        >
          {toast.text}
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 pt-6 flex flex-col lg:flex-row gap-8">
        {/* Desktop Sidebar Tabs */}
        <aside className="hidden lg:flex flex-col gap-1.5 w-60 shrink-0">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-sm font-label text-label-md transition-colors text-left cursor-pointer",
                tab === item.id
                  ? "bg-deep-burgundy text-warm-ivory border border-champagne-gold/40"
                  : "bg-surface-container-low text-deep-burgundy border border-outline-variant hover:border-champagne-gold"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </aside>

        {/* Mobile Horizontal Secondary Pills for all 8 tabs */}
        <div className="lg:hidden flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "shrink-0 px-3.5 py-2 rounded-sm font-label text-label-md border",
                tab === item.id
                  ? "bg-deep-burgundy text-warm-ivory border-deep-burgundy"
                  : "bg-surface-container-low text-deep-burgundy border-outline-variant"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Main Content Panel */}
        <main className="flex-1 min-w-0 flex flex-col gap-6">
          {/* 1. OVERVIEW */}
          {tab === "overview" && (
            <section className="flex flex-col gap-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                  Studio Overview
                </h1>
                <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                  Sri Lanka Date: {overview.todayColombo}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: "Total Bookings", value: overview.totalBookings },
                  { label: "Today's Appointments", value: overview.todaysBookings },
                  { label: "Pending Approval", value: overview.pendingBookings, accent: true },
                  { label: "Confirmed Bookings", value: overview.confirmedBookings },
                  { label: "Active Services", value: overview.activeServices },
                  { label: "Gallery Media", value: overview.galleryCount },
                  {
                    label: "Verified Reviews",
                    value: `${overview.totalReviews} (${overview.averageRating || "—"}★)`,
                  },
                  { label: "New Inquiries", value: overview.newInquiries },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-surface-container-low border border-outline-variant rounded-sm p-4 flex flex-col gap-1"
                  >
                    <span className="font-label text-label-md text-on-surface-variant">
                      {kpi.label}
                    </span>
                    <span
                      className={cn(
                        "font-headline text-headline-lg-mobile tabular-nums",
                        kpi.accent ? "text-oxblood" : "text-deep-burgundy"
                      )}
                    >
                      {kpi.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Integration Status Card */}
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-5 flex flex-col gap-4">
                <h2 className="font-title text-title-lg text-deep-burgundy">
                  Infrastructure &amp; Integration Status
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
                  {[
                    { name: "Database", info: integrations.database },
                    { name: "Directus CMS", info: integrations.directus },
                    { name: "Cloudinary Media", info: integrations.cloudinary },
                    { name: "Email Alerts", info: integrations.emailNotifications },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-2 p-3 bg-surface border border-outline-variant rounded-sm"
                    >
                      <span className="font-label text-label-md text-deep-burgundy">
                        {item.name}
                      </span>
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full font-label text-[11px]",
                          item.info.configured
                            ? "bg-success text-white"
                            : "bg-warning text-white"
                        )}
                      >
                        {item.info.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Notifications */}
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-5 flex flex-col gap-3">
                <h2 className="font-title text-title-lg text-deep-burgundy">
                  Recent Booking Notifications
                </h2>
                {notifications.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Notifications generated by new or updated bookings will appear here.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {notifications.slice(0, 6).map((n) => (
                      <div
                        key={n.id}
                        className="p-3 bg-surface border border-outline-variant rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-body-sm"
                      >
                        <div>
                          <strong className="text-deep-burgundy">
                            {n.subject}
                          </strong>{" "}
                          <span className="text-on-surface-variant">
                            — {n.message}
                          </span>
                        </div>
                        <span className="font-label text-label-sm uppercase text-rosewood shrink-0">
                          {n.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 2. BOOKINGS */}
          {tab === "bookings" && (
            <section className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                  Appointments ({filteredAppointments.length})
                </h1>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="search"
                    placeholder="Search ref, name, phone..."
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    className="px-3 py-2 rounded-sm bg-surface-container-low border border-outline-variant text-body-sm"
                  />
                  <input
                    type="date"
                    value={bookingDateFilter}
                    onChange={(e) => setBookingDateFilter(e.target.value)}
                    className="px-3 py-2 rounded-sm bg-surface-container-low border border-outline-variant text-body-sm tabular-nums"
                  />
                  <select
                    value={bookingStatusFilter}
                    onChange={(e) => setBookingStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-sm bg-surface-container-low border border-outline-variant text-body-sm"
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  {bookingDateFilter && (
                    <button
                      type="button"
                      onClick={() => setBookingDateFilter("")}
                      className="px-3 py-2 rounded-sm border border-outline-variant text-xs font-label cursor-pointer"
                    >
                      Clear Date
                    </button>
                  )}
                </div>
              </div>

              {filteredAppointments.length === 0 ? (
                <div className="bg-surface-container-low border border-outline-variant rounded-sm p-8 text-center">
                  <p className="font-body text-body-md text-on-surface-variant">
                    No appointments match the current filter.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredAppointments.map((apt) => (
                    <article
                      key={apt.id}
                      className="bg-surface-container-low border border-outline-variant rounded-sm p-5 flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-label text-label-sm uppercase text-rosewood tabular-nums">
                            {apt.bookingRef}
                          </span>
                          <h2 className="font-title text-title-md text-deep-burgundy">
                            {apt.customerName}
                          </h2>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {apt.serviceTitle} • {apt.staffName}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "px-2.5 py-1 rounded-full font-label text-[11px] uppercase",
                            apt.status === "confirmed" ||
                              apt.status === "completed"
                              ? "bg-success text-white"
                              : apt.status === "pending"
                                ? "bg-warning text-white"
                                : "bg-error text-white"
                          )}
                        >
                          {apt.status}
                        </span>
                      </div>

                      <div className="text-body-sm text-on-surface flex flex-wrap justify-between gap-2 tabular-nums">
                        <span>
                          {apt.appointmentDate} •{" "}
                          {format12HourTime(apt.startTime)}
                        </span>
                        <span>{apt.customerPhone}</span>
                      </div>
                      <p className="text-xs text-on-surface-variant">
                        {apt.customerEmail}
                        {apt.notes ? ` • Note: ${apt.notes}` : ""}
                      </p>

                      {editingBookingId === apt.id ? (
                        <div className="border-t border-outline-variant pt-3 flex flex-col gap-2">
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="date"
                              value={reschedDate}
                              onChange={(e) => setReschedDate(e.target.value)}
                              className="px-2.5 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                            />
                            <input
                              type="time"
                              value={reschedTime}
                              onChange={(e) => setReschedTime(e.target.value)}
                              className="px-2.5 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={reschedStaffId}
                              onChange={(e) => setReschedStaffId(e.target.value)}
                              className="px-2.5 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                            >
                              {staff.map((st) => (
                                <option key={st.id} value={st.id}>
                                  {st.name}
                                </option>
                              ))}
                            </select>
                            <select
                              value={reschedPaymentStatus}
                              onChange={(e) =>
                                setReschedPaymentStatus(
                                  e.target.value as Appointment["paymentStatus"]
                                )
                              }
                              className="px-2.5 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                            >
                              <option value="pay_at_studio">Pay at Studio</option>
                              <option value="deposit_pending">Deposit Pending</option>
                              <option value="paid">Paid</option>
                            </select>
                          </div>
                          <input
                            type="text"
                            placeholder="Studio notes..."
                            value={reschedNotes}
                            onChange={(e) => setReschedNotes(e.target.value)}
                            className="px-2.5 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(apt.id, {
                                  appointmentDate: reschedDate,
                                  startTime: reschedTime,
                                  staffId: reschedStaffId,
                                  paymentStatus: reschedPaymentStatus,
                                  notes: reschedNotes,
                                })
                              }
                              className="flex-1 py-2 rounded-sm bg-deep-burgundy text-warm-ivory font-label text-xs cursor-pointer"
                            >
                              Save Changes
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingBookingId(null)}
                              className="px-3 py-2 rounded-sm border border-outline-variant font-label text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-3 border-t border-outline-variant flex flex-wrap gap-2">
                          {apt.status !== "confirmed" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(apt.id, { status: "confirmed" })
                              }
                              className="flex-1 py-2 px-3 rounded-sm bg-deep-burgundy text-warm-ivory font-label text-xs cursor-pointer"
                            >
                              Confirm
                            </button>
                          )}
                          {apt.status === "pending" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(apt.id, { status: "rejected" })
                              }
                              className="py-2 px-3 rounded-sm border border-error text-error font-label text-xs cursor-pointer"
                            >
                              Reject
                            </button>
                          )}
                          {apt.status === "confirmed" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(apt.id, { status: "completed" })
                              }
                              className="py-2 px-3 rounded-sm bg-success text-white font-label text-xs cursor-pointer"
                            >
                              Complete
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBookingId(apt.id);
                              setReschedDate(apt.appointmentDate);
                              setReschedTime(apt.startTime);
                              setReschedStaffId(apt.staffId);
                              setReschedPaymentStatus(apt.paymentStatus);
                              setReschedNotes(apt.notes);
                            }}
                            className="py-2 px-3 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-xs cursor-pointer"
                          >
                            Edit / Reschedule
                          </button>
                          {apt.status !== "cancelled" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(apt.id, { status: "cancelled" })
                              }
                              className="py-2 px-3 rounded-sm border border-outline-variant text-on-surface-variant font-label text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 3. SERVICES */}
          {tab === "services" && (
            <section className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                  Services &amp; Rates
                </h1>
                <button
                  type="button"
                  onClick={() => setShowNewService((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-deep-burgundy text-warm-ivory font-label text-label-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Service</span>
                </button>
              </div>

              {showNewService && (
                <form
                  onSubmit={handleCreateService}
                  className="bg-surface-container-low border border-champagne-gold rounded-sm p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Category
                    </span>
                    <select
                      value={srvForm.categoryId}
                      onChange={(e) =>
                        setSrvForm({ ...srvForm, categoryId: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Service Title *
                    </span>
                    <input
                      type="text"
                      required
                      value={srvForm.title}
                      onChange={(e) =>
                        setSrvForm({ ...srvForm, title: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Price (LKR) *
                    </span>
                    <input
                      type="number"
                      required
                      min={0}
                      value={srvForm.priceLkr}
                      onChange={(e) =>
                        setSrvForm({ ...srvForm, priceLkr: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Duration (Minutes) *
                    </span>
                    <input
                      type="number"
                      required
                      min={15}
                      max={600}
                      value={srvForm.durationMinutes}
                      onChange={(e) =>
                        setSrvForm({
                          ...srvForm,
                          durationMinutes: e.target.value,
                        })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant tabular-nums"
                    />
                  </label>
                  <label className="sm:col-span-2 flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Description *
                    </span>
                    <textarea
                      rows={2}
                      required
                      value={srvForm.description}
                      onChange={(e) =>
                        setSrvForm({ ...srvForm, description: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="sm:col-span-2 flex items-center gap-3 cursor-pointer">
                    <span className="px-4 py-2 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-xs inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Service Photo (optional)</span>
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const up = await uploadFile(f);
                        if (up) {
                          setSrvForm({ ...srvForm, mainImage: up.url });
                          notify("Service photo uploaded.");
                        }
                      }}
                    />
                    <span className="text-xs text-on-surface-variant truncate">
                      {srvForm.mainImage}
                    </span>
                  </label>
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewService(false)}
                      className="px-4 py-2 rounded-sm border border-outline-variant font-label text-sm cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-sm bg-deep-burgundy text-warm-ivory font-label text-sm cursor-pointer"
                    >
                      Save New Service
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {services.map((srv) => {
                  const draftPrice =
                    servicePriceDrafts[srv.id] ?? String(srv.priceLkr);
                  return (
                    <article
                      key={srv.id}
                      className="bg-surface-container-low border border-outline-variant rounded-sm p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={srv.mainImage}
                            alt={srv.title}
                            className="w-14 h-14 object-cover rounded-sm border border-outline-variant shrink-0"
                          />
                          <div>
                            <span className="font-label text-[11px] uppercase text-rosewood">
                              {srv.categoryName} • {srv.durationMinutes} mins
                            </span>
                            <h2 className="font-title text-title-md text-deep-burgundy">
                              {srv.title}
                            </h2>
                          </div>
                        </div>
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full font-label text-[11px]",
                            srv.isAvailable
                              ? "bg-success text-white"
                              : "bg-surface-container text-on-surface-variant"
                          )}
                        >
                          {srv.isAvailable ? "Active" : "Paused"}
                        </span>
                      </div>

                      <div className="flex items-end gap-2">
                        <label className="flex-1 flex flex-col gap-1">
                          <span className="font-label text-label-sm text-on-surface-variant">
                            Studio Rate (LKR)
                          </span>
                          <input
                            type="number"
                            value={draftPrice}
                            onChange={(e) =>
                              setServicePriceDrafts((prev) => ({
                                ...prev,
                                [srv.id]: e.target.value,
                              }))
                            }
                            className="px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm tabular-nums"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateService(srv.id, {
                              priceLkr: Number(draftPrice),
                              isPlaceholderPrice: false,
                            })
                          }
                          className="px-4 py-2.5 rounded-sm bg-oxblood text-warm-ivory font-label text-xs cursor-pointer"
                        >
                          Save Rate
                        </button>
                      </div>

                      {editingServiceId === srv.id && serviceEditDraft && (
                        <div className="border-t border-outline-variant pt-3 flex flex-col gap-2.5">
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={serviceEditDraft.categoryId}
                              onChange={(e) =>
                                setServiceEditDraft({
                                  ...serviceEditDraft,
                                  categoryId: e.target.value,
                                })
                              }
                              className="px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                            >
                              {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min={15}
                              max={600}
                              value={serviceEditDraft.durationMinutes}
                              onChange={(e) =>
                                setServiceEditDraft({
                                  ...serviceEditDraft,
                                  durationMinutes: e.target.value,
                                })
                              }
                              aria-label="Duration in minutes"
                              className="px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm tabular-nums"
                            />
                          </div>
                          <input
                            type="text"
                            value={serviceEditDraft.title}
                            onChange={(e) =>
                              setServiceEditDraft({
                                ...serviceEditDraft,
                                title: e.target.value,
                              })
                            }
                            className="px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                          />
                          <textarea
                            rows={2}
                            value={serviceEditDraft.description}
                            onChange={(e) =>
                              setServiceEditDraft({
                                ...serviceEditDraft,
                                description: e.target.value,
                              })
                            }
                            className="px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                          />
                          <label className="inline-flex items-center gap-2 text-xs text-deep-burgundy">
                            <input
                              type="checkbox"
                              checked={serviceEditDraft.isPlaceholderPrice}
                              onChange={(e) =>
                                setServiceEditDraft({
                                  ...serviceEditDraft,
                                  isPlaceholderPrice: e.target.checked,
                                })
                              }
                            />
                            <span>Mark price as indicative placeholder (*)</span>
                          </label>
                          <div className="flex flex-wrap items-center gap-3">
                            <label className="inline-flex items-center gap-2 text-xs font-label text-deep-burgundy cursor-pointer">
                              <Upload className="w-3.5 h-3.5" />
                              <span>Replace Main Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const up = await uploadFile(f);
                                  if (up) {
                                    await handleUpdateService(srv.id, {
                                      mainImage: up.url,
                                    });
                                  }
                                }}
                              />
                            </label>
                            <label className="inline-flex items-center gap-2 text-xs font-label text-oxblood cursor-pointer">
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add Extra Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const up = await uploadFile(f);
                                  if (up) {
                                    setServiceEditDraft({
                                      ...serviceEditDraft,
                                      additionalImages: [
                                        ...serviceEditDraft.additionalImages,
                                        up.url,
                                      ],
                                    });
                                  }
                                }}
                              />
                            </label>
                          </div>
                          {serviceEditDraft.additionalImages.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {serviceEditDraft.additionalImages.map((img, i) => (
                                <div
                                  key={`${img}-${i}`}
                                  className="relative w-12 h-12 rounded-sm overflow-hidden border border-outline-variant"
                                >
                                  <img
                                    src={img}
                                    alt=""
                                    className="w-full h-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    aria-label="Remove extra image"
                                    onClick={() =>
                                      setServiceEditDraft({
                                        ...serviceEditDraft,
                                        additionalImages:
                                          serviceEditDraft.additionalImages.filter(
                                            (_, idx) => idx !== i
                                          ),
                                      })
                                    }
                                    className="absolute top-0 right-0 bg-error text-white p-0.5 cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingServiceId(null);
                                setServiceEditDraft(null);
                              }}
                              className="px-3 py-1.5 rounded-sm border border-outline-variant text-xs font-label cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateService(srv.id, {
                                  categoryId: serviceEditDraft.categoryId,
                                  title: serviceEditDraft.title,
                                  description: serviceEditDraft.description,
                                  durationMinutes: Number(
                                    serviceEditDraft.durationMinutes
                                  ),
                                  isPlaceholderPrice:
                                    serviceEditDraft.isPlaceholderPrice,
                                  additionalImages:
                                    serviceEditDraft.additionalImages,
                                })
                              }
                              className="px-4 py-1.5 rounded-sm bg-deep-burgundy text-warm-ivory text-xs font-label cursor-pointer"
                            >
                              Save Details
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="pt-2 border-t border-outline-variant flex flex-wrap gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            if (editingServiceId === srv.id) {
                              setEditingServiceId(null);
                              setServiceEditDraft(null);
                            } else {
                              setEditingServiceId(srv.id);
                              setServiceEditDraft({
                                categoryId: srv.categoryId,
                                title: srv.title,
                                description: srv.description,
                                durationMinutes: String(srv.durationMinutes),
                                isPlaceholderPrice: srv.isPlaceholderPrice,
                                additionalImages: [...srv.additionalImages],
                              });
                            }
                          }}
                          className="px-3 py-1.5 rounded-sm border border-deep-burgundy text-deep-burgundy font-label cursor-pointer"
                        >
                          {editingServiceId === srv.id ? "Close" : "Edit Details"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateService(srv.id, {
                              isAvailable: !srv.isAvailable,
                            })
                          }
                          className="px-3 py-1.5 rounded-sm border border-outline-variant text-on-surface font-label cursor-pointer"
                        >
                          {srv.isAvailable ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateService(srv.id, {
                              isFeatured: !srv.isFeatured,
                            })
                          }
                          className="px-3 py-1.5 rounded-sm border border-outline-variant text-on-surface font-label cursor-pointer"
                        >
                          {srv.isFeatured ? "Unfeature" : "Feature"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteService(srv.id)}
                          className="px-2.5 py-1.5 rounded-sm text-error hover:bg-error/10 font-label ml-auto cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* 4. GALLERY */}
          {tab === "gallery" && (
            <section className="flex flex-col gap-6">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                Gallery &amp; Video Portfolio
              </h1>

              {/* Mobile-First Upload Box */}
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-5 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Title (e.g., Bridal Soft Glam)"
                    value={galTitle}
                    onChange={(e) => setGalTitle(e.target.value)}
                    className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant text-sm"
                  />
                  <select
                    value={galCatId}
                    onChange={(e) => setGalCatId(e.target.value)}
                    className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant text-sm"
                  >
                    {galleryCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Short caption (optional)"
                    value={galCaption}
                    onChange={(e) => setGalCaption(e.target.value)}
                    className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-6">
                  <label className="inline-flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={galFeatured}
                      onChange={(e) => setGalFeatured(e.target.checked)}
                    />
                    <span>Feature on Homepage</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={galIsBeforeAfter}
                      onChange={(e) => setGalIsBeforeAfter(e.target.checked)}
                    />
                    <span>Before &amp; After Transformation Slider</span>
                  </label>
                </div>

                {galIsBeforeAfter ? (
                  <form
                    onSubmit={handleCreateBeforeAfter}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-champagne-gold/60 bg-surface rounded-sm p-4"
                  >
                    <label className="flex flex-col gap-2 cursor-pointer">
                      <span className="font-label text-label-sm text-deep-burgundy">
                        Before Photo *
                      </span>
                      <div className="border border-dashed border-outline-variant rounded-sm p-4 text-center text-xs hover:border-deep-burgundy">
                        {galBeforeUrl ? (
                          <img
                            src={galBeforeUrl}
                            alt="Before preview"
                            className="h-28 w-full object-cover rounded-sm"
                          />
                        ) : (
                          <span>Tap to Upload Before Photo</span>
                        )}
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingMedia}
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const up = await uploadFile(f);
                          if (up) setGalBeforeUrl(up.url);
                        }}
                      />
                    </label>
                    <label className="flex flex-col gap-2 cursor-pointer">
                      <span className="font-label text-label-sm text-deep-burgundy">
                        After Photo *
                      </span>
                      <div className="border border-dashed border-outline-variant rounded-sm p-4 text-center text-xs hover:border-deep-burgundy">
                        {galAfterUrl ? (
                          <img
                            src={galAfterUrl}
                            alt="After preview"
                            className="h-28 w-full object-cover rounded-sm"
                          />
                        ) : (
                          <span>Tap to Upload After Photo</span>
                        )}
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingMedia}
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const up = await uploadFile(f);
                          if (up) setGalAfterUrl(up.url);
                        }}
                      />
                    </label>
                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="submit"
                        disabled={uploadingMedia || !galBeforeUrl || !galAfterUrl}
                        className="px-5 py-2.5 rounded-sm bg-deep-burgundy text-warm-ivory disabled:opacity-50 font-label text-xs cursor-pointer"
                      >
                        Publish Before &amp; After
                      </button>
                    </div>
                  </form>
                ) : (
                  <label className="border-2 border-dashed border-champagne-gold bg-surface rounded-sm p-6 flex flex-col items-center gap-2 text-center cursor-pointer hover:bg-surface-container-low">
                    <Upload className="w-7 h-7 text-deep-burgundy" />
                    <span className="font-title text-title-md text-deep-burgundy">
                      {uploadingMedia
                        ? "Uploading Media..."
                        : "Tap to Upload Photo or Video from Phone"}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {integrations.cloudinary.configured
                        ? "Auto-optimized via Cloudinary CDN"
                        : "Saved locally (Cloudinary activates automatically when keys are added)"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      disabled={uploadingMedia}
                      onChange={handleGalleryUpload}
                      className="hidden"
                    />
                  </label>
                )}

                <div className="flex gap-2 pt-2 border-t border-outline-variant">
                  <input
                    type="text"
                    placeholder="New gallery category name"
                    value={newGalCatName}
                    onChange={(e) => setNewGalCatName(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryCategory}
                    className="px-4 py-2 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-xs cursor-pointer"
                  >
                    Add Category
                  </button>
                </div>
              </div>

              {/* Existing Gallery Items with Reorder, Replace & Delete */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {gallery.map((item, idx) => (
                  <div
                    key={item.id}
                    className="bg-surface-container-low border border-outline-variant rounded-sm overflow-hidden flex flex-col"
                  >
                    <div className="relative h-48 bg-surface-container">
                      {item.mediaType === "video" ? (
                        <video
                          src={item.mediaUrl}
                          controls
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={item.mediaUrl}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-sm bg-deep-burgundy/85 text-warm-ivory text-[11px] font-label">
                        {item.categoryName}
                      </span>
                    </div>
                    <div className="p-4 flex flex-col gap-2">
                      <span className="font-title text-title-md text-deep-burgundy truncate">
                        {item.title}
                        {item.isBeforeAfter ? " (Before/After)" : ""}
                      </span>
                      {editingGalleryId === item.id && galEditDraft && (
                        <div className="border-t border-outline-variant pt-2 flex flex-col gap-2">
                          <input
                            type="text"
                            value={galEditDraft.title}
                            onChange={(e) =>
                              setGalEditDraft({
                                ...galEditDraft,
                                title: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-sm bg-surface border border-outline-variant text-xs"
                          />
                          <select
                            value={galEditDraft.categoryId}
                            onChange={(e) =>
                              setGalEditDraft({
                                ...galEditDraft,
                                categoryId: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-sm bg-surface border border-outline-variant text-xs"
                          >
                            {galleryCategories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder="Caption"
                            value={galEditDraft.caption}
                            onChange={(e) =>
                              setGalEditDraft({
                                ...galEditDraft,
                                caption: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-sm bg-surface border border-outline-variant text-xs"
                          />
                          <label className="inline-flex items-center gap-1.5 text-xs">
                            <input
                              type="checkbox"
                              checked={galEditDraft.isFeatured}
                              onChange={(e) =>
                                setGalEditDraft({
                                  ...galEditDraft,
                                  isFeatured: e.target.checked,
                                })
                              }
                            />
                            <span>Featured on Homepage</span>
                          </label>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSaveGalleryEdit(item.id)}
                              className="flex-1 py-1.5 rounded-sm bg-deep-burgundy text-warm-ivory text-xs font-label cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingGalleryId(null);
                                setGalEditDraft(null);
                              }}
                              className="px-2.5 py-1.5 rounded-sm border border-outline-variant text-xs font-label cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-outline-variant">
                        <button
                          type="button"
                          aria-label="Move up"
                          onClick={() => handleMoveGallery(idx, -1)}
                          className="p-1.5 rounded-sm border border-outline-variant hover:border-deep-burgundy cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move down"
                          onClick={() => handleMoveGallery(idx, 1)}
                          className="p-1.5 rounded-sm border border-outline-variant hover:border-deep-burgundy cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingGalleryId === item.id) {
                              setEditingGalleryId(null);
                              setGalEditDraft(null);
                            } else {
                              setEditingGalleryId(item.id);
                              setGalEditDraft({
                                categoryId: item.categoryId,
                                title: item.title,
                                caption: item.caption,
                                isFeatured: item.isFeatured,
                              });
                            }
                          }}
                          className="px-2.5 py-1 rounded-sm border border-outline-variant text-deep-burgundy text-xs font-label cursor-pointer"
                        >
                          Edit
                        </button>
                        <label className="px-2.5 py-1 rounded-sm border border-deep-burgundy text-deep-burgundy text-xs font-label cursor-pointer">
                          Replace
                          <input
                            type="file"
                            accept="image/*,video/*"
                            className="hidden"
                            onChange={(e) => handleReplaceGalleryImage(item.id, e)}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDeleteGallery(item.id)}
                          aria-label="Delete media"
                          className="p-1.5 rounded-sm text-error hover:bg-error/10 ml-auto cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 5. HOMEPAGE & ABOUT CMS */}
          {tab === "content" && (
            <section className="flex flex-col gap-5">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                Homepage &amp; About Content
              </h1>
              <form
                onSubmit={handleSaveHomepage}
                className="bg-surface-container-low border border-outline-variant rounded-sm p-5 sm:p-7 flex flex-col gap-4"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-deep-burgundy">
                    Hero Heading
                  </span>
                  <input
                    type="text"
                    value={homepage.heroHeading}
                    onChange={(e) =>
                      setHomepage({ ...homepage, heroHeading: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-deep-burgundy">
                    Hero Supporting Description
                  </span>
                  <textarea
                    rows={2}
                    value={homepage.heroSubheading}
                    onChange={(e) =>
                      setHomepage({
                        ...homepage,
                        heroSubheading: e.target.value,
                      })
                    }
                    className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-4">
                  <img
                    src={homepage.heroImageUrl}
                    alt="Hero preview"
                    className="w-28 h-20 object-cover rounded-sm border border-outline-variant"
                  />
                  <label className="px-4 py-2.5 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-xs cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-4 h-4" />
                    <span>Change Hero Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const up = await uploadFile(f);
                        if (up) {
                          setHomepage({ ...homepage, heroImageUrl: up.url });
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Primary CTA Label
                    </span>
                    <input
                      type="text"
                      value={homepage.heroPrimaryCta}
                      onChange={(e) =>
                        setHomepage({
                          ...homepage,
                          heroPrimaryCta: e.target.value,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Secondary CTA Label
                    </span>
                    <input
                      type="text"
                      value={homepage.heroSecondaryCta}
                      onChange={(e) =>
                        setHomepage({
                          ...homepage,
                          heroSecondaryCta: e.target.value,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-outline-variant">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Intro Heading
                    </span>
                    <input
                      type="text"
                      value={homepage.introHeading}
                      onChange={(e) =>
                        setHomepage({
                          ...homepage,
                          introHeading: e.target.value,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Intro Description
                    </span>
                    <input
                      type="text"
                      value={homepage.introBody}
                      onChange={(e) =>
                        setHomepage({
                          ...homepage,
                          introBody: e.target.value,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-outline-variant">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Promotional Banner Text
                    </span>
                    <input
                      type="text"
                      value={homepage.promoBannerText}
                      onChange={(e) =>
                        setHomepage({
                          ...homepage,
                          promoBannerText: e.target.value,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex items-center gap-2 self-end pb-2.5">
                    <input
                      type="checkbox"
                      checked={homepage.promoBannerActive}
                      onChange={(e) =>
                        setHomepage({
                          ...homepage,
                          promoBannerActive: e.target.checked,
                        })
                      }
                    />
                    <span className="font-label text-label-md text-deep-burgundy">
                      Display Hero Promo Banner
                    </span>
                  </label>
                </div>

                <label className="flex flex-col gap-1 pt-2 border-t border-outline-variant">
                  <span className="font-label text-label-md text-deep-burgundy">
                    About Us Heading
                  </span>
                  <input
                    type="text"
                    value={homepage.aboutHeading}
                    onChange={(e) =>
                      setHomepage({ ...homepage, aboutHeading: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-deep-burgundy">
                    About Intro Summary
                  </span>
                  <textarea
                    rows={2}
                    value={homepage.aboutBody}
                    onChange={(e) =>
                      setHomepage({ ...homepage, aboutBody: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-4">
                  <img
                    src={homepage.aboutImageUrl}
                    alt="About studio preview"
                    className="w-28 h-20 object-cover rounded-sm border border-outline-variant"
                  />
                  <label className="px-4 py-2.5 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-xs cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-4 h-4" />
                    <span>Change About Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const up = await uploadFile(f);
                        if (up) {
                          setHomepage({ ...homepage, aboutImageUrl: up.url });
                        }
                      }}
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-deep-burgundy">
                    About Brand Story
                  </span>
                  <textarea
                    rows={3}
                    value={homepage.aboutStory}
                    onChange={(e) =>
                      setHomepage({ ...homepage, aboutStory: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Studio Mission
                    </span>
                    <textarea
                      rows={2}
                      value={homepage.aboutMission}
                      onChange={(e) =>
                        setHomepage({
                          ...homepage,
                          aboutMission: e.target.value,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Studio Vision
                    </span>
                    <textarea
                      rows={2}
                      value={homepage.aboutVision}
                      onChange={(e) =>
                        setHomepage({
                          ...homepage,
                          aboutVision: e.target.value,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-outline-variant">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Bridal Showcase Heading
                    </span>
                    <input
                      type="text"
                      value={homepage.bridalShowcaseHeading}
                      onChange={(e) =>
                        setHomepage({
                          ...homepage,
                          bridalShowcaseHeading: e.target.value,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Bridal Showcase Copy
                    </span>
                    <input
                      type="text"
                      value={homepage.bridalShowcaseBody}
                      onChange={(e) =>
                        setHomepage({
                          ...homepage,
                          bridalShowcaseBody: e.target.value,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="self-start px-7 py-3 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-lg cursor-pointer"
                >
                  Publish Content Updates
                </button>
              </form>
            </section>
          )}

          {/* 6. OFFERS */}
          {tab === "offers" && (
            <section className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                  Offers &amp; Packages
                </h1>
                <button
                  type="button"
                  onClick={() => setShowNewOffer((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-deep-burgundy text-warm-ivory font-label text-label-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Offer</span>
                </button>
              </div>

              {showNewOffer && (
                <form
                  onSubmit={handleCreateOffer}
                  className="bg-surface-container-low border border-champagne-gold rounded-sm p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <input
                    type="text"
                    required
                    placeholder="Offer title"
                    value={offerForm.title}
                    onChange={(e) =>
                      setOfferForm({ ...offerForm, title: e.target.value })
                    }
                    className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g., Bridal Package)"
                    value={offerForm.badgeLabel}
                    onChange={(e) =>
                      setOfferForm({ ...offerForm, badgeLabel: e.target.value })
                    }
                    className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Original LKR"
                    value={offerForm.originalPriceLkr}
                    onChange={(e) =>
                      setOfferForm({
                        ...offerForm,
                        originalPriceLkr: e.target.value,
                      })
                    }
                    className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant tabular-nums"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Offer LKR"
                    value={offerForm.offerPriceLkr}
                    onChange={(e) =>
                      setOfferForm({
                        ...offerForm,
                        offerPriceLkr: e.target.value,
                      })
                    }
                    className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant tabular-nums"
                  />
                  <input
                    type="date"
                    required
                    value={offerForm.startDate}
                    onChange={(e) =>
                      setOfferForm({ ...offerForm, startDate: e.target.value })
                    }
                    className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                  />
                  <input
                    type="date"
                    required
                    value={offerForm.expiryDate}
                    onChange={(e) =>
                      setOfferForm({ ...offerForm, expiryDate: e.target.value })
                    }
                    className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                  />
                  <select
                    value={offerForm.linkedServiceId}
                    onChange={(e) =>
                      setOfferForm({
                        ...offerForm,
                        linkedServiceId: e.target.value,
                      })
                    }
                    className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant text-sm"
                  >
                    <option value="">Link to Service (optional)</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="px-3.5 py-2 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-xs inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Offer Image</span>
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const up = await uploadFile(f);
                        if (up) {
                          setOfferForm({ ...offerForm, imageUrl: up.url });
                          notify("Offer image uploaded.");
                        }
                      }}
                    />
                    <span className="text-xs text-on-surface-variant truncate">
                      {offerForm.imageUrl}
                    </span>
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Package details..."
                    value={offerForm.description}
                    onChange={(e) =>
                      setOfferForm({
                        ...offerForm,
                        description: e.target.value,
                      })
                    }
                    className="sm:col-span-2 px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                  />
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-sm bg-deep-burgundy text-warm-ivory font-label text-sm cursor-pointer"
                    >
                      Publish Offer
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {offers.map((o) => (
                  <article
                    key={o.id}
                    className="bg-surface-container-low border border-outline-variant rounded-sm p-5 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-label text-[11px] uppercase text-rosewood">
                          {o.badgeLabel} • {o.startDate} to {o.expiryDate}
                        </span>
                        <h2 className="font-headline text-headline-md text-deep-burgundy">
                          {o.title}
                        </h2>
                      </div>
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-[11px] font-label",
                          o.isActive
                            ? "bg-success text-white"
                            : "bg-surface-container text-on-surface-variant"
                        )}
                      >
                        {o.isActive ? "Published" : "Hidden"}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {o.description}
                    </p>
                    {editingOfferId === o.id && offerEditDraft && (
                      <div className="border-t border-outline-variant pt-3 flex flex-col gap-2">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={offerEditDraft.title}
                            onChange={(e) =>
                              setOfferEditDraft({
                                ...offerEditDraft,
                                title: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-sm bg-surface border border-outline-variant text-xs"
                          />
                          <input
                            type="text"
                            value={offerEditDraft.badgeLabel}
                            onChange={(e) =>
                              setOfferEditDraft({
                                ...offerEditDraft,
                                badgeLabel: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-sm bg-surface border border-outline-variant text-xs"
                          />
                          <input
                            type="number"
                            value={offerEditDraft.originalPriceLkr}
                            onChange={(e) =>
                              setOfferEditDraft({
                                ...offerEditDraft,
                                originalPriceLkr: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-sm bg-surface border border-outline-variant text-xs tabular-nums"
                          />
                          <input
                            type="number"
                            value={offerEditDraft.offerPriceLkr}
                            onChange={(e) =>
                              setOfferEditDraft({
                                ...offerEditDraft,
                                offerPriceLkr: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-sm bg-surface border border-outline-variant text-xs tabular-nums"
                          />
                          <input
                            type="date"
                            value={offerEditDraft.startDate}
                            onChange={(e) =>
                              setOfferEditDraft({
                                ...offerEditDraft,
                                startDate: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-sm bg-surface border border-outline-variant text-xs"
                          />
                          <input
                            type="date"
                            value={offerEditDraft.expiryDate}
                            onChange={(e) =>
                              setOfferEditDraft({
                                ...offerEditDraft,
                                expiryDate: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-sm bg-surface border border-outline-variant text-xs"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={offerEditDraft.description}
                          onChange={(e) =>
                            setOfferEditDraft({
                              ...offerEditDraft,
                              description: e.target.value,
                            })
                          }
                          className="px-2.5 py-1.5 rounded-sm bg-surface border border-outline-variant text-xs"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingOfferId(null);
                              setOfferEditDraft(null);
                            }}
                            className="px-3 py-1 rounded-sm border border-outline-variant text-xs font-label cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateOffer(o.id)}
                            className="px-3 py-1 rounded-sm bg-deep-burgundy text-warm-ivory text-xs font-label cursor-pointer"
                          >
                            Save Offer
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
                      <span className="font-title text-title-md text-oxblood tabular-nums">
                        {formatLkr(o.offerPriceLkr)} (was{" "}
                        {formatLkr(o.originalPriceLkr)})
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (editingOfferId === o.id) {
                              setEditingOfferId(null);
                              setOfferEditDraft(null);
                            } else {
                              setEditingOfferId(o.id);
                              setOfferEditDraft({
                                title: o.title,
                                badgeLabel: o.badgeLabel,
                                description: o.description,
                                originalPriceLkr: String(o.originalPriceLkr),
                                offerPriceLkr: String(o.offerPriceLkr),
                                startDate: o.startDate,
                                expiryDate: o.expiryDate,
                                imageUrl: o.imageUrl,
                                linkedServiceId: o.linkedServiceId || "",
                              });
                            }
                          }}
                          className="px-3 py-1.5 rounded-sm border border-outline-variant text-deep-burgundy font-label text-xs cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleOfferActive(o)}
                          className="px-3 py-1.5 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-xs cursor-pointer"
                        >
                          {o.isActive ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteOffer(o.id)}
                          className="p-1.5 text-error cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 7. REVIEWS */}
          {tab === "reviews" && (
            <section className="flex flex-col gap-5">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                Customer Review Moderation
              </h1>
              {reviews.length === 0 ? (
                <div className="bg-surface-container-low border border-outline-variant rounded-sm p-8 text-center">
                  <p className="font-body text-body-md text-on-surface-variant">
                    No customer reviews have been submitted yet. Submitted reviews appear here for your approval before going live.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {reviews.map((r) => (
                    <article
                      key={r.id}
                      className="bg-surface-container-low border border-outline-variant rounded-sm p-5 flex flex-col gap-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <strong className="font-title text-title-md text-deep-burgundy">
                            {r.customerName}
                          </strong>{" "}
                          <span className="text-champagne-gold font-label">
                            {"★".repeat(r.rating)}
                          </span>
                        </div>
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[11px] font-label uppercase",
                            r.status === "approved"
                              ? "bg-success text-white"
                              : r.status === "pending"
                                ? "bg-warning text-white"
                                : "bg-error text-white"
                          )}
                        >
                          {r.status}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-on-surface">
                        &ldquo;{r.comment}&rdquo;
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-outline-variant">
                        <button
                          type="button"
                          onClick={() => moderateReview(r.id, "approved")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-success text-white font-label text-xs cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        {r.status === "approved" && (
                          <button
                            type="button"
                            onClick={() =>
                              moderateReview(r.id, "approved", !r.isFeatured)
                            }
                            className="px-3 py-1.5 rounded-sm border border-champagne-gold text-deep-burgundy font-label text-xs cursor-pointer"
                          >
                            {r.isFeatured ? "Unfeature" : "Feature"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => moderateReview(r.id, "hidden")}
                          className="px-3 py-1.5 rounded-sm border border-outline-variant font-label text-xs cursor-pointer"
                        >
                          Hide
                        </button>
                        <button
                          type="button"
                          onClick={() => moderateReview(r.id, "rejected")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-error text-error font-label text-xs cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteReview(r.id)}
                          aria-label="Delete review"
                          className="p-1.5 rounded-sm text-error hover:bg-error/10 ml-auto cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 8. SETTINGS, STAFF, HOLIDAYS & INQUIRIES */}
          {tab === "settings" && (
            <section className="flex flex-col gap-8">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-burgundy">
                Salon Settings, Team &amp; Inquiries
              </h1>

              {/* Salon Details & Socials */}
              <form
                onSubmit={handleSaveSettings}
                className="bg-surface-container-low border border-outline-variant rounded-sm p-5 sm:p-7 flex flex-col gap-4"
              >
                <h2 className="font-title text-title-lg text-deep-burgundy">
                  Contact, Booking &amp; Social Media Links
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Studio Name
                    </span>
                    <input
                      type="text"
                      value={settings.studioName}
                      onChange={(e) =>
                        setSettings({ ...settings, studioName: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      City &amp; Country
                    </span>
                    <input
                      type="text"
                      value={settings.cityCountry}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          cityCountry: e.target.value,
                        })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Phone Display
                    </span>
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={(e) =>
                        setSettings({ ...settings, phone: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      WhatsApp Digits (94...)
                    </span>
                    <input
                      type="text"
                      value={settings.whatsappNumber}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          whatsappNumber: e.target.value,
                        })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Email
                    </span>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) =>
                        setSettings({ ...settings, email: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Address
                    </span>
                    <input
                      type="text"
                      value={settings.address}
                      onChange={(e) =>
                        setSettings({ ...settings, address: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Instagram URL
                    </span>
                    <input
                      type="url"
                      placeholder="https://instagram.com/..."
                      value={settings.instagramUrl}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          instagramUrl: e.target.value,
                        })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Facebook URL
                    </span>
                    <input
                      type="url"
                      placeholder="https://facebook.com/..."
                      value={settings.facebookUrl}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          facebookUrl: e.target.value,
                        })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      TikTok URL
                    </span>
                    <input
                      type="url"
                      placeholder="https://tiktok.com/@..."
                      value={settings.tiktokUrl}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          tiktokUrl: e.target.value,
                        })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      YouTube URL
                    </span>
                    <input
                      type="url"
                      placeholder="https://youtube.com/@..."
                      value={settings.youtubeUrl}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          youtubeUrl: e.target.value,
                        })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Slot Interval (Minutes)
                    </span>
                    <select
                      value={settings.slotIntervalMinutes}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          slotIntervalMinutes: Number(e.target.value),
                        })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant tabular-nums"
                    >
                      <option value={15}>15 mins</option>
                      <option value={30}>30 mins</option>
                      <option value={45}>45 mins</option>
                      <option value={60}>60 mins</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Google Maps Embed URL
                    </span>
                    <input
                      type="url"
                      value={settings.googleMapsEmbedUrl}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          googleMapsEmbedUrl: e.target.value,
                        })
                      }
                      className="px-3 py-2.5 rounded-sm bg-surface border border-outline-variant"
                    />
                  </label>
                </div>

                {/* Business Hours Editor */}
                <div className="pt-3 border-t border-outline-variant flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Display Business Hours
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          businessHours: [
                            ...settings.businessHours,
                            { day: "", hours: "" },
                          ],
                        })
                      }
                      className="text-xs font-label text-deep-burgundy border border-outline-variant px-2.5 py-1 rounded-sm cursor-pointer"
                    >
                      + Add Row
                    </button>
                  </div>
                  {settings.businessHours.map((bh, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        placeholder="Day(s)"
                        value={bh.day}
                        onChange={(e) => {
                          const next = [...settings.businessHours];
                          next[idx] = { ...next[idx], day: e.target.value };
                          setSettings({ ...settings, businessHours: next });
                        }}
                        className="sm:col-span-5 px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Hours"
                        value={bh.hours}
                        onChange={(e) => {
                          const next = [...settings.businessHours];
                          next[idx] = { ...next[idx], hours: e.target.value };
                          setSettings({ ...settings, businessHours: next });
                        }}
                        className="sm:col-span-6 px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm tabular-nums"
                      />
                      <button
                        type="button"
                        aria-label="Remove hours row"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            businessHours: settings.businessHours.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="sm:col-span-1 text-error flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <label className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    checked={settings.bookingAutoConfirm}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bookingAutoConfirm: e.target.checked,
                      })
                    }
                  />
                  <span className="font-label text-label-md text-deep-burgundy">
                    Instant Booking Confirmation (Uncheck to require manual owner approval)
                  </span>
                </label>

                <button
                  type="submit"
                  className="self-start px-6 py-3 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-md cursor-pointer"
                >
                  Save Studio Settings
                </button>
              </form>

              {/* Staff Management */}
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-5 flex flex-col gap-4">
                <h2 className="font-title text-title-lg text-deep-burgundy">
                  Beauty Team &amp; Specialists
                </h2>
                <div className="grid grid-cols-1 gap-3">
                  {staff.map((m) => {
                    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                    return (
                      <div
                        key={m.id}
                        className="p-3.5 bg-surface border border-outline-variant rounded-sm flex flex-col gap-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-title text-title-md text-deep-burgundy">
                              {m.name}
                            </p>
                            <p className="text-xs text-on-surface-variant">
                              {m.roleTitle}
                              {m.specialty ? ` • ${m.specialty}` : ""}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openStaffSchedule(m.id)}
                              className="px-2.5 py-1 rounded-sm border border-outline-variant text-xs font-label text-deep-burgundy cursor-pointer"
                            >
                              {scheduleStaffId === m.id ? "Close Hours" : "Weekly Hours"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (editingStaffId === m.id) {
                                  setEditingStaffId(null);
                                  setStaffEditDraft(null);
                                } else {
                                  setEditingStaffId(m.id);
                                  setStaffEditDraft({
                                    name: m.name,
                                    roleTitle: m.roleTitle,
                                    specialty: m.specialty,
                                    bio: m.bio,
                                    phone: m.phone,
                                    avatarUrl: m.avatarUrl,
                                  });
                                }
                              }}
                              className="px-2.5 py-1 rounded-sm border border-deep-burgundy text-xs font-label text-deep-burgundy cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleStaffActive(m)}
                              className={cn(
                                "px-2.5 py-1 rounded-sm text-xs font-label cursor-pointer",
                                m.isActive
                                  ? "bg-success text-white"
                                  : "bg-surface-container text-on-surface-variant"
                              )}
                            >
                              {m.isActive ? "Active" : "Off"}
                            </button>
                          </div>
                        </div>

                        {editingStaffId === m.id && staffEditDraft && (
                          <div className="border-t border-outline-variant pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={staffEditDraft.name}
                              onChange={(e) =>
                                setStaffEditDraft({
                                  ...staffEditDraft,
                                  name: e.target.value,
                                })
                              }
                              placeholder="Name"
                              className="px-2.5 py-1.5 rounded-sm bg-surface-container-low border border-outline-variant text-xs"
                            />
                            <input
                              type="text"
                              value={staffEditDraft.roleTitle}
                              onChange={(e) =>
                                setStaffEditDraft({
                                  ...staffEditDraft,
                                  roleTitle: e.target.value,
                                })
                              }
                              placeholder="Role Title"
                              className="px-2.5 py-1.5 rounded-sm bg-surface-container-low border border-outline-variant text-xs"
                            />
                            <input
                              type="text"
                              value={staffEditDraft.specialty}
                              onChange={(e) =>
                                setStaffEditDraft({
                                  ...staffEditDraft,
                                  specialty: e.target.value,
                                })
                              }
                              placeholder="Specialty"
                              className="px-2.5 py-1.5 rounded-sm bg-surface-container-low border border-outline-variant text-xs"
                            />
                            <input
                              type="text"
                              value={staffEditDraft.phone}
                              onChange={(e) =>
                                setStaffEditDraft({
                                  ...staffEditDraft,
                                  phone: e.target.value,
                                })
                              }
                              placeholder="Phone"
                              className="px-2.5 py-1.5 rounded-sm bg-surface-container-low border border-outline-variant text-xs"
                            />
                            <textarea
                              rows={2}
                              value={staffEditDraft.bio}
                              onChange={(e) =>
                                setStaffEditDraft({
                                  ...staffEditDraft,
                                  bio: e.target.value,
                                })
                              }
                              placeholder="Bio"
                              className="sm:col-span-2 px-2.5 py-1.5 rounded-sm bg-surface-container-low border border-outline-variant text-xs"
                            />
                            <div className="sm:col-span-2 flex items-center justify-between gap-2">
                              <label className="inline-flex items-center gap-1.5 text-xs font-label text-deep-burgundy cursor-pointer">
                                <Upload className="w-3.5 h-3.5" />
                                <span>Upload Avatar</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (!f) return;
                                    const up = await uploadFile(f);
                                    if (up) {
                                      setStaffEditDraft({
                                        ...staffEditDraft,
                                        avatarUrl: up.url,
                                      });
                                    }
                                  }}
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => handleSaveStaffDetails(m.id)}
                                className="px-3.5 py-1.5 rounded-sm bg-deep-burgundy text-warm-ivory text-xs font-label cursor-pointer"
                              >
                                Save Profile
                              </button>
                            </div>
                          </div>
                        )}

                        {scheduleStaffId === m.id && (
                          <div className="border-t border-outline-variant pt-3 flex flex-col gap-2">
                            <span className="font-label text-xs text-deep-burgundy">
                              Weekly Working Hours (Asia/Colombo)
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {scheduleDraft.map((dayRow, idx) => (
                                <div
                                  key={dayRow.dayOfWeek}
                                  className="flex items-center gap-2 text-xs bg-surface-container-low p-2 rounded-sm border border-outline-variant"
                                >
                                  <label className="inline-flex items-center gap-1.5 w-16 font-label">
                                    <input
                                      type="checkbox"
                                      checked={dayRow.isWorking}
                                      onChange={(e) => {
                                        const next = [...scheduleDraft];
                                        next[idx] = {
                                          ...next[idx],
                                          isWorking: e.target.checked,
                                        };
                                        setScheduleDraft(next);
                                      }}
                                    />
                                    <span>{dayNames[dayRow.dayOfWeek]}</span>
                                  </label>
                                  <input
                                    type="time"
                                    disabled={!dayRow.isWorking}
                                    value={dayRow.startTime}
                                    onChange={(e) => {
                                      const next = [...scheduleDraft];
                                      next[idx] = {
                                        ...next[idx],
                                        startTime: e.target.value,
                                      };
                                      setScheduleDraft(next);
                                    }}
                                    className="px-2 py-1 rounded-sm bg-surface border border-outline-variant tabular-nums"
                                  />
                                  <span>–</span>
                                  <input
                                    type="time"
                                    disabled={!dayRow.isWorking}
                                    value={dayRow.endTime}
                                    onChange={(e) => {
                                      const next = [...scheduleDraft];
                                      next[idx] = {
                                        ...next[idx],
                                        endTime: e.target.value,
                                      };
                                      setScheduleDraft(next);
                                    }}
                                    className="px-2 py-1 rounded-sm bg-surface border border-outline-variant tabular-nums"
                                  />
                                </div>
                              ))}
                            </div>
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => handleSaveStaffSchedule(m.id)}
                                className="px-4 py-1.5 rounded-sm bg-deep-burgundy text-warm-ivory text-xs font-label cursor-pointer"
                              >
                                Save Schedule
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleAddStaff}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-outline-variant"
                >
                  <input
                    type="text"
                    required
                    placeholder="Specialist name"
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    className="px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Role title"
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Specialty"
                    value={newStaffSpecialty}
                    onChange={(e) => setNewStaffSpecialty(e.target.value)}
                    className="px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-sm bg-deep-burgundy text-warm-ivory font-label text-xs cursor-pointer"
                  >
                    Add Specialist
                  </button>
                </form>
              </div>

              {/* Salon Holidays */}
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-5 flex flex-col gap-4">
                <h2 className="font-title text-title-lg text-deep-burgundy">
                  Salon Holidays &amp; Closed Dates
                </h2>
                <div className="flex flex-wrap gap-2">
                  {holidays.map((h) => (
                    <div
                      key={h.id}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-sm tabular-nums"
                    >
                      <span>
                        <strong>{h.holidayDate}</strong> — {h.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteHoliday(h.id)}
                        className="text-error cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={handleAddHoliday}
                  className="flex flex-wrap gap-2 pt-2 border-t border-outline-variant"
                >
                  <input
                    type="date"
                    required
                    value={newHolidayDate}
                    onChange={(e) => setNewHolidayDate(e.target.value)}
                    className="px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Holiday name"
                    value={newHolidayTitle}
                    onChange={(e) => setNewHolidayTitle(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-sm bg-surface border border-outline-variant text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-sm bg-deep-burgundy text-warm-ivory font-label text-xs cursor-pointer"
                  >
                    Block Date
                  </button>
                </form>
              </div>

              {/* Inquiries */}
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-5 flex flex-col gap-3">
                <h2 className="font-title text-title-lg text-deep-burgundy flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-rosewood" />
                  <span>Contact Inquiries ({inquiries.length})</span>
                </h2>
                {inquiries.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">
                    Customer contact form messages will appear here.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="p-3.5 bg-surface border border-outline-variant rounded-sm flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <strong className="text-deep-burgundy">
                            {inq.customerName} ({inq.customerPhone})
                          </strong>
                          <select
                            value={inq.status}
                            onChange={(e) =>
                              updateInquiry(
                                inq.id,
                                e.target.value as Inquiry["status"]
                              )
                            }
                            className="px-2 py-1 rounded-sm border border-outline-variant text-xs"
                          >
                            <option value="new">New</option>
                            <option value="replied">Replied</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>
                        <p className="text-sm text-on-surface-variant">
                          {inq.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Bottom Touch-Friendly Mobile Navigation */}
      <nav
        aria-label="Owner Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-deep-burgundy text-warm-ivory border-t border-champagne-gold/30 grid grid-cols-4 h-16"
      >
        {[
          { id: "bookings" as OwnerTab, label: "Bookings", icon: <Calendar className="w-5 h-5" /> },
          { id: "services" as OwnerTab, label: "Services", icon: <Scissors className="w-5 h-5" /> },
          { id: "gallery" as OwnerTab, label: "Gallery", icon: <ImagePlus className="w-5 h-5" /> },
          { id: "settings" as OwnerTab, label: "Studio", icon: <Settings className="w-5 h-5" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 text-[11px] font-label",
              tab === item.id ? "text-champagne-gold" : "text-warm-ivory/85"
            )}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
