export type UserRole = "owner" | "manager" | "staff";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "completed";

export type BookingMode = "instant" | "request";

export type ReviewStatus = "pending" | "approved" | "rejected" | "hidden";

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Service {
  id: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  title: string;
  slug: string;
  description: string;
  mainImage: string;
  additionalImages: string[];
  priceLkr: number;
  isPlaceholderPrice: boolean;
  durationMinutes: number;
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface StaffMember {
  id: string;
  name: string;
  roleTitle: string;
  bio: string;
  specialty: string;
  avatarUrl: string;
  phone: string;
  isActive: boolean;
  sortOrder: number;
}

export interface StaffAvailability {
  id: string;
  staffId: string;
  dayOfWeek: number; // 0 = Sun .. 6 = Sat
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  isWorking: boolean;
}

export interface SalonHoliday {
  id: string;
  holidayDate: string; // YYYY-MM-DD
  title: string;
  reason: string;
  isFullDay: boolean;
}

export interface Appointment {
  id: string;
  bookingRef: string;
  serviceId: string;
  serviceTitle?: string;
  staffId: string;
  staffName?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  notes: string;
  appointmentDate: string; // YYYY-MM-DD (Asia/Colombo)
  startTime: string;       // HH:MM (24h Asia/Colombo)
  endTime: string;         // HH:MM (24h Asia/Colombo)
  durationMinutes: number;
  priceLkrSnapshot: number;
  bookingMode: BookingMode;
  status: AppointmentStatus;
  paymentStatus: "pay_at_studio" | "deposit_pending" | "paid";
  createdAt: string;
  updatedAt: string;
}

export interface GalleryCategory {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  title: string;
  caption: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  thumbnailUrl: string;
  isBeforeAfter: boolean;
  beforeImageUrl: string;
  afterImageUrl: string;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface Review {
  id: string;
  customerName: string;
  customerEmail: string;
  serviceId: string | null;
  serviceTitle?: string;
  bookingRef: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  isFeatured: boolean;
  moderatedAt: string | null;
  createdAt: string;
}

export interface Offer {
  id: string;
  title: string;
  slug: string;
  badgeLabel: string;
  description: string;
  imageUrl: string;
  originalPriceLkr: number;
  offerPriceLkr: number;
  startDate: string;
  expiryDate: string;
  isActive: boolean;
  linkedServiceId: string | null;
  createdAt: string;
}

export interface AboutValueItem {
  title: string;
  description: string;
}

export interface HomepageContent {
  id: string;
  heroHeading: string;
  heroSubheading: string;
  heroImageUrl: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  promoBannerText: string;
  promoBannerActive: boolean;
  introHeading: string;
  introBody: string;
  aboutHeading: string;
  aboutBody: string;
  aboutStory: string;
  aboutMission: string;
  aboutVision: string;
  aboutValues: AboutValueItem[];
  aboutImageUrl: string;
  whyChooseItems: AboutValueItem[];
  bridalShowcaseHeading: string;
  bridalShowcaseBody: string;
  updatedAt: string;
}

export interface BusinessHourItem {
  day: string;
  hours: string;
}

export interface SiteSettings {
  id: string;
  studioName: string;
  address: string;
  cityCountry: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  businessHours: BusinessHourItem[];
  bookingAutoConfirm: boolean;
  slotIntervalMinutes: number;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  googleMapsEmbedUrl: string;
  updatedAt: string;
}

export interface Inquiry {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  message: string;
  status: "new" | "replied" | "archived";
  createdAt: string;
}

export interface NotificationLog {
  id: string;
  channel: string;
  recipient: string;
  subject: string;
  message: string;
  relatedBookingRef: string;
  status: "queued" | "sent" | "failed";
  createdAt: string;
}

export interface IntegrationStatus {
  database: {
    mode: "postgresql" | "sqlite-local";
    configured: boolean;
    label: string;
  };
  directus: {
    configured: boolean;
    url: string | null;
    label: string;
  };
  cloudinary: {
    configured: boolean;
    cloudName: string | null;
    label: string;
  };
  emailNotifications: {
    configured: boolean;
    label: string;
  };
}

export interface AvailableSlot {
  startTime: string;     // HH:MM (24h)
  endTime: string;       // HH:MM (24h)
  displayLabel: string;  // 10:30 AM
  staffId: string;
  staffName: string;
}
