import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import {
  getColomboCurrentTime,
  getColomboToday,
  getDayOfWeekFromDateStr,
  format12HourTime,
  isValidTimeHHMM,
  minutesToTime,
  timeToMinutes,
  toColomboIso,
} from "@/lib/colombo-time";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { isDirectusConfigured, syncToDirectus } from "@/lib/directus";
import { dispatchEmailNotification } from "@/lib/notifications";
import {
  SEED_AVAILABILITY,
  SEED_CATEGORIES,
  SEED_GALLERY,
  SEED_GALLERY_CATEGORIES,
  SEED_HOLIDAYS,
  SEED_HOMEPAGE,
  SEED_OFFERS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_STAFF,
} from "@/lib/db/seed-data";
import type {
  Appointment,
  AppointmentStatus,
  AvailableSlot,
  BookingMode,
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

type SqliteDb = {
  exec(sql: string): void;
  prepare(sql: string): {
    run(...params: unknown[]): { changes: number };
    get(...params: unknown[]): Record<string, unknown> | undefined;
    all(...params: unknown[]): Record<string, unknown>[];
  };
};

const globalForDb = globalThis as unknown as {
  __cgSqlite?: SqliteDb;
  __cgPgPool?: Pool;
  __cgInitialized?: boolean;
};

function isPgMode(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function getSqlite(): SqliteDb {
  if (globalForDb.__cgSqlite) return globalForDb.__cgSqlite;
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, "studio.db");
  const sqliteMod = (
    process as unknown as {
      getBuiltinModule?: (id: string) => {
        DatabaseSync: new (path: string) => SqliteDb;
      };
    }
  ).getBuiltinModule?.("node:sqlite");
  if (!sqliteMod) {
    throw new Error(
      "Node.js built-in node:sqlite module is unavailable. Use Node 22.5+ or configure DATABASE_URL for PostgreSQL."
    );
  }
  const sqlite = new sqliteMod.DatabaseSync(dbPath);
  sqlite.exec("PRAGMA journal_mode = WAL;");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  sqlite.exec("PRAGMA busy_timeout = 5000;");
  initSqliteSchema(sqlite);
  globalForDb.__cgSqlite = sqlite;
  return sqlite;
}

function getPgPool(): Pool {
  if (globalForDb.__cgPgPool) return globalForDb.__cgPgPool;
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl:
      process.env.NODE_ENV === "production" &&
      !process.env.DATABASE_URL?.includes("localhost")
        ? { rejectUnauthorized: false }
        : undefined,
  });
  globalForDb.__cgPgPool = pool;
  return pool;
}

function initSqliteSchema(sqlite: SqliteDb) {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS staff (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role_title TEXT NOT NULL,
      bio TEXT NOT NULL DEFAULT '',
      specialty TEXT NOT NULL DEFAULT '',
      avatar_url TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS service_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES service_categories(id),
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      main_image TEXT NOT NULL,
      additional_images TEXT NOT NULL DEFAULT '[]',
      price_lkr INTEGER NOT NULL,
      is_placeholder_price INTEGER NOT NULL DEFAULT 1,
      duration_minutes INTEGER NOT NULL,
      is_available INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS staff_availability (
      id TEXT PRIMARY KEY,
      staff_id TEXT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
      day_of_week INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      is_working INTEGER NOT NULL DEFAULT 1,
      UNIQUE(staff_id, day_of_week)
    );

    CREATE TABLE IF NOT EXISTS salon_holidays (
      id TEXT PRIMARY KEY,
      holiday_date TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      reason TEXT NOT NULL DEFAULT '',
      is_full_day INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      booking_ref TEXT NOT NULL UNIQUE,
      service_id TEXT NOT NULL REFERENCES services(id),
      staff_id TEXT NOT NULL REFERENCES staff(id),
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      appointment_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      price_lkr_snapshot INTEGER NOT NULL,
      booking_mode TEXT NOT NULL DEFAULT 'instant',
      status TEXT NOT NULL DEFAULT 'pending',
      payment_status TEXT NOT NULL DEFAULT 'pay_at_studio',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_appt_date_staff ON appointments(appointment_date, staff_id, status);

    CREATE TABLE IF NOT EXISTS gallery_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS gallery (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES gallery_categories(id),
      title TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      media_type TEXT NOT NULL DEFAULT 'image',
      media_url TEXT NOT NULL,
      thumbnail_url TEXT NOT NULL DEFAULT '',
      is_before_after INTEGER NOT NULL DEFAULT 0,
      before_image_url TEXT NOT NULL DEFAULT '',
      after_image_url TEXT NOT NULL DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      service_id TEXT REFERENCES services(id) ON DELETE SET NULL,
      booking_ref TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      is_featured INTEGER NOT NULL DEFAULT 0,
      moderated_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      badge_label TEXT NOT NULL DEFAULT 'Seasonal Offer',
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      original_price_lkr INTEGER NOT NULL,
      offer_price_lkr INTEGER NOT NULL,
      start_date TEXT NOT NULL,
      expiry_date TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      linked_service_id TEXT REFERENCES services(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS homepage_content (
      id TEXT PRIMARY KEY,
      hero_heading TEXT NOT NULL,
      hero_subheading TEXT NOT NULL,
      hero_image_url TEXT NOT NULL,
      hero_primary_cta TEXT NOT NULL,
      hero_secondary_cta TEXT NOT NULL,
      promo_banner_text TEXT NOT NULL,
      promo_banner_active INTEGER NOT NULL DEFAULT 0,
      intro_heading TEXT NOT NULL,
      intro_body TEXT NOT NULL,
      about_heading TEXT NOT NULL,
      about_body TEXT NOT NULL,
      about_story TEXT NOT NULL,
      about_mission TEXT NOT NULL,
      about_vision TEXT NOT NULL,
      about_values TEXT NOT NULL,
      about_image_url TEXT NOT NULL,
      why_choose_items TEXT NOT NULL,
      bridal_showcase_heading TEXT NOT NULL,
      bridal_showcase_body TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      studio_name TEXT NOT NULL,
      address TEXT NOT NULL,
      city_country TEXT NOT NULL,
      phone TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      email TEXT NOT NULL,
      business_hours TEXT NOT NULL,
      booking_auto_confirm INTEGER NOT NULL DEFAULT 1,
      slot_interval_minutes INTEGER NOT NULL DEFAULT 30,
      instagram_url TEXT NOT NULL DEFAULT '',
      facebook_url TEXT NOT NULL DEFAULT '',
      tiktok_url TEXT NOT NULL DEFAULT '',
      youtube_url TEXT NOT NULL DEFAULT '',
      google_maps_embed_url TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      channel TEXT NOT NULL DEFAULT 'system',
      recipient TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      related_booking_ref TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'queued',
      created_at TEXT NOT NULL
    );
  `);

  seedSqliteIfEmpty(sqlite);
}

function seedSqliteIfEmpty(sqlite: SqliteDb) {
  const now = new Date().toISOString();

  // Owner user
  const userCount = (
    sqlite.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number }
  ).c;
  if (userCount === 0) {
    const ownerEmail =
      process.env.OWNER_EMAIL || "priyankacharles06@gmail.com";
    const ownerPassword =
      process.env.OWNER_INITIAL_PASSWORD || "CharlesGrace2026!";
    const hash = bcrypt.hashSync(ownerPassword, 10);
    sqlite
      .prepare(
        `INSERT INTO users (id, email, password_hash, full_name, role, is_active, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'owner', 1, ?, ?)`
      )
      .run("usr-owner", ownerEmail.toLowerCase(), hash, "Priyanka Charles", now, now);
  }

  // Categories
  const catCount = (
    sqlite.prepare("SELECT COUNT(*) as c FROM service_categories").get() as {
      c: number;
    }
  ).c;
  if (catCount === 0) {
    const stmt = sqlite.prepare(
      `INSERT INTO service_categories (id, name, slug, description, sort_order, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const c of SEED_CATEGORIES) {
      stmt.run(c.id, c.name, c.slug, c.description, c.sortOrder, c.isActive ? 1 : 0, now, now);
    }
  }

  // Services
  const srvCount = (
    sqlite.prepare("SELECT COUNT(*) as c FROM services").get() as { c: number }
  ).c;
  if (srvCount === 0) {
    const stmt = sqlite.prepare(
      `INSERT INTO services (id, category_id, title, slug, description, main_image, additional_images, price_lkr, is_placeholder_price, duration_minutes, is_available, is_featured, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const s of SEED_SERVICES) {
      stmt.run(
        s.id,
        s.categoryId,
        s.title,
        s.slug,
        s.description,
        s.mainImage,
        JSON.stringify(s.additionalImages),
        s.priceLkr,
        s.isPlaceholderPrice ? 1 : 0,
        s.durationMinutes,
        s.isAvailable ? 1 : 0,
        s.isFeatured ? 1 : 0,
        s.sortOrder,
        now,
        now
      );
    }
  }

  // Staff & Availability
  const staffCount = (
    sqlite.prepare("SELECT COUNT(*) as c FROM staff").get() as { c: number }
  ).c;
  if (staffCount === 0) {
    const stmt = sqlite.prepare(
      `INSERT INTO staff (id, name, role_title, bio, specialty, avatar_url, phone, is_active, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const st of SEED_STAFF) {
      stmt.run(
        st.id,
        st.name,
        st.roleTitle,
        st.bio,
        st.specialty,
        st.avatarUrl,
        st.phone,
        st.isActive ? 1 : 0,
        st.sortOrder,
        now,
        now
      );
    }
    const avlStmt = sqlite.prepare(
      `INSERT INTO staff_availability (id, staff_id, day_of_week, start_time, end_time, is_working)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    for (const a of SEED_AVAILABILITY) {
      avlStmt.run(a.id, a.staffId, a.dayOfWeek, a.startTime, a.endTime, a.isWorking ? 1 : 0);
    }
  }

  // Holidays
  const holCount = (
    sqlite.prepare("SELECT COUNT(*) as c FROM salon_holidays").get() as {
      c: number;
    }
  ).c;
  if (holCount === 0) {
    const stmt = sqlite.prepare(
      `INSERT INTO salon_holidays (id, holiday_date, title, reason, is_full_day, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    for (const h of SEED_HOLIDAYS) {
      stmt.run(h.id, h.holidayDate, h.title, h.reason, h.isFullDay ? 1 : 0, now);
    }
  }

  // Gallery categories & items
  const gcatCount = (
    sqlite.prepare("SELECT COUNT(*) as c FROM gallery_categories").get() as {
      c: number;
    }
  ).c;
  if (gcatCount === 0) {
    const gcStmt = sqlite.prepare(
      `INSERT INTO gallery_categories (id, name, slug, sort_order) VALUES (?, ?, ?, ?)`
    );
    for (const gc of SEED_GALLERY_CATEGORIES) {
      gcStmt.run(gc.id, gc.name, gc.slug, gc.sortOrder);
    }
    const gStmt = sqlite.prepare(
      `INSERT INTO gallery (id, category_id, title, caption, media_type, media_url, thumbnail_url, is_before_after, before_image_url, after_image_url, is_featured, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const g of SEED_GALLERY) {
      gStmt.run(
        g.id,
        g.categoryId,
        g.title,
        g.caption,
        g.mediaType,
        g.mediaUrl,
        g.thumbnailUrl,
        g.isBeforeAfter ? 1 : 0,
        g.beforeImageUrl,
        g.afterImageUrl,
        g.isFeatured ? 1 : 0,
        g.sortOrder,
        now
      );
    }
  }

  // Offers
  const offCount = (
    sqlite.prepare("SELECT COUNT(*) as c FROM offers").get() as { c: number }
  ).c;
  if (offCount === 0) {
    const stmt = sqlite.prepare(
      `INSERT INTO offers (id, title, slug, badge_label, description, image_url, original_price_lkr, offer_price_lkr, start_date, expiry_date, is_active, linked_service_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const o of SEED_OFFERS) {
      stmt.run(
        o.id,
        o.title,
        o.slug,
        o.badgeLabel,
        o.description,
        o.imageUrl,
        o.originalPriceLkr,
        o.offerPriceLkr,
        o.startDate,
        o.expiryDate,
        o.isActive ? 1 : 0,
        o.linkedServiceId,
        now
      );
    }
  }

  // Homepage Content
  const hpCount = (
    sqlite.prepare("SELECT COUNT(*) as c FROM homepage_content").get() as {
      c: number;
    }
  ).c;
  if (hpCount === 0) {
    const h = SEED_HOMEPAGE;
    sqlite
      .prepare(
        `INSERT INTO homepage_content (id, hero_heading, hero_subheading, hero_image_url, hero_primary_cta, hero_secondary_cta, promo_banner_text, promo_banner_active, intro_heading, intro_body, about_heading, about_body, about_story, about_mission, about_vision, about_values, about_image_url, why_choose_items, bridal_showcase_heading, bridal_showcase_body, updated_at)
         VALUES ('main', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        h.heroHeading,
        h.heroSubheading,
        h.heroImageUrl,
        h.heroPrimaryCta,
        h.heroSecondaryCta,
        h.promoBannerText,
        h.promoBannerActive ? 1 : 0,
        h.introHeading,
        h.introBody,
        h.aboutHeading,
        h.aboutBody,
        h.aboutStory,
        h.aboutMission,
        h.aboutVision,
        JSON.stringify(h.aboutValues),
        h.aboutImageUrl,
        JSON.stringify(h.whyChooseItems),
        h.bridalShowcaseHeading,
        h.bridalShowcaseBody,
        now
      );
  }

  // Site Settings
  const setCount = (
    sqlite.prepare("SELECT COUNT(*) as c FROM site_settings").get() as {
      c: number;
    }
  ).c;
  if (setCount === 0) {
    const s = SEED_SETTINGS;
    sqlite
      .prepare(
        `INSERT INTO site_settings (id, studio_name, address, city_country, phone, whatsapp_number, email, business_hours, booking_auto_confirm, slot_interval_minutes, instagram_url, facebook_url, tiktok_url, youtube_url, google_maps_embed_url, updated_at)
         VALUES ('main', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        s.studioName,
        s.address,
        s.cityCountry,
        s.phone,
        s.whatsappNumber,
        s.email,
        JSON.stringify(s.businessHours),
        s.bookingAutoConfirm ? 1 : 0,
        s.slotIntervalMinutes,
        s.instagramUrl,
        s.facebookUrl,
        s.tiktokUrl,
        s.youtubeUrl,
        s.googleMapsEmbedUrl,
        now
      );
  }
}

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(5).toString("hex")}`;
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || uid("item")
  );
}

function parseJsonArray<T>(val: unknown, fallback: T[] = []): T[] {
  if (Array.isArray(val)) return val as T[];
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function mapService(r: Record<string, unknown>): Service {
  return {
    id: String(r.id),
    categoryId: String(r.category_id),
    categoryName: r.category_name ? String(r.category_name) : undefined,
    categorySlug: r.category_slug ? String(r.category_slug) : undefined,
    title: String(r.title),
    slug: String(r.slug),
    description: String(r.description),
    mainImage: String(r.main_image),
    additionalImages: parseJsonArray<string>(r.additional_images, []),
    priceLkr: Number(r.price_lkr),
    isPlaceholderPrice: Boolean(r.is_placeholder_price),
    durationMinutes: Number(r.duration_minutes),
    isAvailable: Boolean(r.is_available),
    isFeatured: Boolean(r.is_featured),
    sortOrder: Number(r.sort_order ?? 0),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapAppointment(r: Record<string, unknown>): Appointment {
  return {
    id: String(r.id),
    bookingRef: String(r.booking_ref),
    serviceId: String(r.service_id),
    serviceTitle: r.service_title ? String(r.service_title) : undefined,
    staffId: String(r.staff_id),
    staffName: r.staff_name ? String(r.staff_name) : undefined,
    customerName: String(r.customer_name),
    customerPhone: String(r.customer_phone),
    customerEmail: String(r.customer_email),
    notes: String(r.notes ?? ""),
    appointmentDate: String(r.appointment_date).slice(0, 10),
    startTime: String(r.start_time),
    endTime: String(r.end_time),
    durationMinutes: Number(r.duration_minutes),
    priceLkrSnapshot: Number(r.price_lkr_snapshot),
    bookingMode: (r.booking_mode === "request" ? "request" : "instant") as BookingMode,
    status: String(r.status) as AppointmentStatus,
    paymentStatus: (r.payment_status || "pay_at_studio") as Appointment["paymentStatus"],
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapGalleryItem(r: Record<string, unknown>): GalleryItem {
  return {
    id: String(r.id),
    categoryId: String(r.category_id),
    categoryName: r.category_name ? String(r.category_name) : undefined,
    categorySlug: r.category_slug ? String(r.category_slug) : undefined,
    title: String(r.title),
    caption: String(r.caption ?? ""),
    mediaType: r.media_type === "video" ? "video" : "image",
    mediaUrl: String(r.media_url),
    thumbnailUrl: String(r.thumbnail_url ?? ""),
    isBeforeAfter: Boolean(r.is_before_after),
    beforeImageUrl: String(r.before_image_url ?? ""),
    afterImageUrl: String(r.after_image_url ?? ""),
    isFeatured: Boolean(r.is_featured),
    sortOrder: Number(r.sort_order ?? 0),
    createdAt: String(r.created_at),
  };
}

function mapReview(r: Record<string, unknown>): Review {
  return {
    id: String(r.id),
    customerName: String(r.customer_name),
    customerEmail: String(r.customer_email ?? ""),
    serviceId: r.service_id ? String(r.service_id) : null,
    serviceTitle: r.service_title ? String(r.service_title) : undefined,
    bookingRef: String(r.booking_ref ?? ""),
    rating: Number(r.rating),
    comment: String(r.comment),
    status: String(r.status) as ReviewStatus,
    isFeatured: Boolean(r.is_featured),
    moderatedAt: r.moderated_at ? String(r.moderated_at) : null,
    createdAt: String(r.created_at),
  };
}

function mapOffer(r: Record<string, unknown>): Offer {
  return {
    id: String(r.id),
    title: String(r.title),
    slug: String(r.slug),
    badgeLabel: String(r.badge_label ?? "Seasonal Offer"),
    description: String(r.description),
    imageUrl: String(r.image_url),
    originalPriceLkr: Number(r.original_price_lkr),
    offerPriceLkr: Number(r.offer_price_lkr),
    startDate: String(r.start_date).slice(0, 10),
    expiryDate: String(r.expiry_date).slice(0, 10),
    isActive: Boolean(r.is_active),
    linkedServiceId: r.linked_service_id ? String(r.linked_service_id) : null,
    createdAt: String(r.created_at),
  };
}

export class BookingConflictError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 409) {
    super(message);
    this.name = "BookingConflictError";
    this.statusCode = statusCode;
  }
}

export const db = {
  getIntegrationStatus(): IntegrationStatus {
    const pgConfigured = isPgMode();
    const directusConfigured = isDirectusConfigured();
    const cloudinaryConfigured = isCloudinaryConfigured();
    const emailConfigured = Boolean(process.env.RESEND_API_KEY);
    return {
      database: {
        mode: pgConfigured ? "postgresql" : "sqlite-local",
        configured: pgConfigured,
        label: pgConfigured
          ? "PostgreSQL Connected"
          : "Local Transactional SQLite (Pending DATABASE_URL)",
      },
      directus: {
        configured: directusConfigured,
        url: process.env.DIRECTUS_URL || null,
        label: directusConfigured
          ? "Directus CMS Connected"
          : "Pending DIRECTUS_URL & Token",
      },
      cloudinary: {
        configured: cloudinaryConfigured,
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || null,
        label: cloudinaryConfigured
          ? "Cloudinary Media Connected"
          : "Local Studio Storage (Pending Cloudinary Keys)",
      },
      emailNotifications: {
        configured: emailConfigured,
        label: emailConfigured
          ? "Resend Email Active"
          : "Internal Notification Log (Pending RESEND_API_KEY)",
      },
    };
  },

  async verifyOwnerCredentials(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    if (isPgMode()) {
      const pool = getPgPool();
      const res = await pool.query(
        "SELECT * FROM users WHERE LOWER(email) = $1 AND is_active = TRUE LIMIT 1",
        [normalizedEmail]
      );
      const user = res.rows[0];
      if (!user) return null;
      const ok = await bcrypt.compare(password, String(user.password_hash));
      if (!ok) return null;
      return {
        userId: String(user.id),
        email: String(user.email),
        fullName: String(user.full_name),
        role: String(user.role) as "owner" | "manager" | "staff",
      };
    }

    const sqlite = getSqlite();
    const user = sqlite
      .prepare(
        "SELECT * FROM users WHERE LOWER(email) = ? AND is_active = 1 LIMIT 1"
      )
      .get(normalizedEmail);
    if (!user) return null;
    const ok = await bcrypt.compare(password, String(user.password_hash));
    if (!ok) return null;
    return {
      userId: String(user.id),
      email: String(user.email),
      fullName: String(user.full_name),
      role: String(user.role) as "owner" | "manager" | "staff",
    };
  },

  async getServiceCategories(): Promise<ServiceCategory[]> {
    if (isPgMode()) {
      const res = await getPgPool().query(
        "SELECT * FROM service_categories ORDER BY sort_order ASC, name ASC"
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        slug: String(r.slug),
        description: String(r.description),
        sortOrder: Number(r.sort_order),
        isActive: Boolean(r.is_active),
      }));
    }
    const rows = getSqlite()
      .prepare(
        "SELECT * FROM service_categories ORDER BY sort_order ASC, name ASC"
      )
      .all();
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      slug: String(r.slug),
      description: String(r.description),
      sortOrder: Number(r.sort_order),
      isActive: Boolean(r.is_active),
    }));
  },

  async getServices(opts?: {
    includeUnavailable?: boolean;
    categorySlug?: string;
    featuredOnly?: boolean;
  }): Promise<Service[]> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    if (!opts?.includeUnavailable) {
      conditions.push(isPgMode() ? "s.is_available = TRUE" : "s.is_available = 1");
    }
    if (opts?.featuredOnly) {
      conditions.push(isPgMode() ? "s.is_featured = TRUE" : "s.is_featured = 1");
    }
    if (opts?.categorySlug && opts.categorySlug !== "all") {
      params.push(opts.categorySlug);
      conditions.push(
        isPgMode() ? `c.slug = $${params.length}` : "c.slug = ?"
      );
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const sql = `
      SELECT s.*, c.name AS category_name, c.slug AS category_slug
      FROM services s
      JOIN service_categories c ON c.id = s.category_id
      ${where}
      ORDER BY s.sort_order ASC, s.created_at DESC
    `;
    if (isPgMode()) {
      const res = await getPgPool().query(sql, params);
      return res.rows.map(mapService);
    }
    const rows = getSqlite()
      .prepare(sql)
      .all(...params);
    return rows.map(mapService);
  },

  async getServiceById(id: string): Promise<Service | null> {
    const sql = `
      SELECT s.*, c.name AS category_name, c.slug AS category_slug
      FROM services s
      JOIN service_categories c ON c.id = s.category_id
      WHERE s.id = ${isPgMode() ? "$1" : "?"}
      LIMIT 1
    `;
    if (isPgMode()) {
      const res = await getPgPool().query(sql, [id]);
      return res.rows[0] ? mapService(res.rows[0]) : null;
    }
    const row = getSqlite().prepare(sql).get(id);
    return row ? mapService(row) : null;
  },

  async createService(input: {
    categoryId: string;
    title: string;
    description: string;
    mainImage: string;
    additionalImages?: string[];
    priceLkr: number;
    isPlaceholderPrice?: boolean;
    durationMinutes: number;
    isAvailable?: boolean;
    isFeatured?: boolean;
  }): Promise<Service> {
    const id = uid("srv");
    const slug = `${slugify(input.title)}-${crypto.randomBytes(2).toString("hex")}`;
    const now = new Date().toISOString();
    const additional = input.additionalImages ?? [];
    if (isPgMode()) {
      await getPgPool().query(
        `INSERT INTO services (id, category_id, title, slug, description, main_image, additional_images, price_lkr, is_placeholder_price, duration_minutes, is_available, is_featured, sort_order, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,50,$13,$13)`,
        [
          id,
          input.categoryId,
          input.title,
          slug,
          input.description,
          input.mainImage,
          JSON.stringify(additional),
          input.priceLkr,
          input.isPlaceholderPrice ?? true,
          input.durationMinutes,
          input.isAvailable ?? true,
          input.isFeatured ?? false,
          now,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `INSERT INTO services (id, category_id, title, slug, description, main_image, additional_images, price_lkr, is_placeholder_price, duration_minutes, is_available, is_featured, sort_order, created_at, updated_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,50,?,?)`
        )
        .run(
          id,
          input.categoryId,
          input.title,
          slug,
          input.description,
          input.mainImage,
          JSON.stringify(additional),
          input.priceLkr,
          (input.isPlaceholderPrice ?? true) ? 1 : 0,
          input.durationMinutes,
          (input.isAvailable ?? true) ? 1 : 0,
          (input.isFeatured ?? false) ? 1 : 0,
          now,
          now
        );
    }
    const created = (await this.getServiceById(id))!;
    void syncToDirectus("services", "POST", id, {
      id,
      category_id: input.categoryId,
      title: input.title,
      price_lkr: input.priceLkr,
      duration_minutes: input.durationMinutes,
    });
    return created;
  },

  async updateService(
    id: string,
    updates: Partial<{
      categoryId: string;
      title: string;
      description: string;
      mainImage: string;
      additionalImages: string[];
      priceLkr: number;
      isPlaceholderPrice: boolean;
      durationMinutes: number;
      isAvailable: boolean;
      isFeatured: boolean;
      sortOrder: number;
    }>
  ): Promise<Service | null> {
    const existing = await this.getServiceById(id);
    if (!existing) return null;
    const now = new Date().toISOString();
    const next = {
      categoryId: updates.categoryId ?? existing.categoryId,
      title: updates.title ?? existing.title,
      description: updates.description ?? existing.description,
      mainImage: updates.mainImage ?? existing.mainImage,
      additionalImages: updates.additionalImages ?? existing.additionalImages,
      priceLkr: updates.priceLkr ?? existing.priceLkr,
      isPlaceholderPrice:
        updates.isPlaceholderPrice ?? existing.isPlaceholderPrice,
      durationMinutes: updates.durationMinutes ?? existing.durationMinutes,
      isAvailable: updates.isAvailable ?? existing.isAvailable,
      isFeatured: updates.isFeatured ?? existing.isFeatured,
      sortOrder: updates.sortOrder ?? existing.sortOrder,
    };

    if (isPgMode()) {
      await getPgPool().query(
        `UPDATE services SET category_id=$1, title=$2, description=$3, main_image=$4, additional_images=$5, price_lkr=$6, is_placeholder_price=$7, duration_minutes=$8, is_available=$9, is_featured=$10, sort_order=$11, updated_at=$12 WHERE id=$13`,
        [
          next.categoryId,
          next.title,
          next.description,
          next.mainImage,
          JSON.stringify(next.additionalImages),
          next.priceLkr,
          next.isPlaceholderPrice,
          next.durationMinutes,
          next.isAvailable,
          next.isFeatured,
          next.sortOrder,
          now,
          id,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `UPDATE services SET category_id=?, title=?, description=?, main_image=?, additional_images=?, price_lkr=?, is_placeholder_price=?, duration_minutes=?, is_available=?, is_featured=?, sort_order=?, updated_at=? WHERE id=?`
        )
        .run(
          next.categoryId,
          next.title,
          next.description,
          next.mainImage,
          JSON.stringify(next.additionalImages),
          next.priceLkr,
          next.isPlaceholderPrice ? 1 : 0,
          next.durationMinutes,
          next.isAvailable ? 1 : 0,
          next.isFeatured ? 1 : 0,
          next.sortOrder,
          now,
          id
        );
    }
    void syncToDirectus("services", "PATCH", id, next);
    return this.getServiceById(id);
  },

  async deleteService(id: string): Promise<{ deleted: boolean; archived?: boolean }> {
    // If appointments reference this service, soft-archive instead of breaking FK
    if (isPgMode()) {
      const refCheck = await getPgPool().query(
        "SELECT COUNT(*)::int AS c FROM appointments WHERE service_id = $1",
        [id]
      );
      if (refCheck.rows[0].c > 0) {
        await getPgPool().query(
          "UPDATE services SET is_available = FALSE, is_featured = FALSE WHERE id = $1",
          [id]
        );
        return { deleted: false, archived: true };
      }
      await getPgPool().query("DELETE FROM services WHERE id = $1", [id]);
      void syncToDirectus("services", "DELETE", id);
      return { deleted: true };
    }
    const sqlite = getSqlite();
    const refCount = (
      sqlite
        .prepare("SELECT COUNT(*) as c FROM appointments WHERE service_id = ?")
        .get(id) as { c: number }
    ).c;
    if (refCount > 0) {
      sqlite
        .prepare(
          "UPDATE services SET is_available = 0, is_featured = 0 WHERE id = ?"
        )
        .run(id);
      return { deleted: false, archived: true };
    }
    sqlite.prepare("DELETE FROM services WHERE id = ?").run(id);
    void syncToDirectus("services", "DELETE", id);
    return { deleted: true };
  },

  async getStaff(activeOnly = false): Promise<StaffMember[]> {
    const where = activeOnly
      ? isPgMode()
        ? "WHERE is_active = TRUE"
        : "WHERE is_active = 1"
      : "";
    const sql = `SELECT * FROM staff ${where} ORDER BY sort_order ASC, name ASC`;
    const rows = isPgMode()
      ? (await getPgPool().query(sql)).rows
      : getSqlite().prepare(sql).all();
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      roleTitle: String(r.role_title),
      bio: String(r.bio),
      specialty: String(r.specialty),
      avatarUrl: String(r.avatar_url),
      phone: String(r.phone ?? ""),
      isActive: Boolean(r.is_active),
      sortOrder: Number(r.sort_order ?? 0),
    }));
  },

  async createStaff(input: {
    name: string;
    roleTitle: string;
    bio?: string;
    specialty?: string;
    avatarUrl?: string;
    phone?: string;
  }): Promise<StaffMember> {
    const id = uid("stf");
    const now = new Date().toISOString();
    const avatar = input.avatarUrl || "/images/staff-lead.jpg";
    if (isPgMode()) {
      await getPgPool().query(
        `INSERT INTO staff (id, name, role_title, bio, specialty, avatar_url, phone, is_active, sort_order, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE,20,$8,$8)`,
        [
          id,
          input.name,
          input.roleTitle,
          input.bio || "",
          input.specialty || "",
          avatar,
          input.phone || "",
          now,
        ]
      );
      for (let d = 0; d <= 6; d++) {
        await getPgPool().query(
          `INSERT INTO staff_availability (id, staff_id, day_of_week, start_time, end_time, is_working)
           VALUES ($1,$2,$3,'09:30','19:30',$4)`,
          [`avl-${id}-${d}`, id, d, d !== 1]
        );
      }
    } else {
      const sqlite = getSqlite();
      sqlite
        .prepare(
          `INSERT INTO staff (id, name, role_title, bio, specialty, avatar_url, phone, is_active, sort_order, created_at, updated_at)
           VALUES (?,?,?,?,?,?,?,1,20,?,?)`
        )
        .run(
          id,
          input.name,
          input.roleTitle,
          input.bio || "",
          input.specialty || "",
          avatar,
          input.phone || "",
          now,
          now
        );
      const avlStmt = sqlite.prepare(
        `INSERT INTO staff_availability (id, staff_id, day_of_week, start_time, end_time, is_working) VALUES (?,?,?,?,?,?)`
      );
      for (let d = 0; d <= 6; d++) {
        avlStmt.run(`avl-${id}-${d}`, id, d, "09:30", "19:30", d !== 1 ? 1 : 0);
      }
    }
    const all = await this.getStaff();
    return all.find((s) => s.id === id)!;
  },

  async updateStaff(
    id: string,
    updates: Partial<StaffMember>
  ): Promise<StaffMember | null> {
    const all = await this.getStaff();
    const existing = all.find((s) => s.id === id);
    if (!existing) return null;
    const next = { ...existing, ...updates };
    const now = new Date().toISOString();
    if (isPgMode()) {
      await getPgPool().query(
        `UPDATE staff SET name=$1, role_title=$2, bio=$3, specialty=$4, avatar_url=$5, phone=$6, is_active=$7, updated_at=$8 WHERE id=$9`,
        [
          next.name,
          next.roleTitle,
          next.bio,
          next.specialty,
          next.avatarUrl,
          next.phone,
          next.isActive,
          now,
          id,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `UPDATE staff SET name=?, role_title=?, bio=?, specialty=?, avatar_url=?, phone=?, is_active=?, updated_at=? WHERE id=?`
        )
        .run(
          next.name,
          next.roleTitle,
          next.bio,
          next.specialty,
          next.avatarUrl,
          next.phone,
          next.isActive ? 1 : 0,
          now,
          id
        );
    }
    return next;
  },

  async getStaffAvailability(staffId?: string): Promise<StaffAvailability[]> {
    const sql = staffId
      ? `SELECT * FROM staff_availability WHERE staff_id = ${isPgMode() ? "$1" : "?"} ORDER BY day_of_week ASC`
      : "SELECT * FROM staff_availability ORDER BY staff_id ASC, day_of_week ASC";
    const rows = isPgMode()
      ? (await getPgPool().query(sql, staffId ? [staffId] : [])).rows
      : staffId
        ? getSqlite().prepare(sql).all(staffId)
        : getSqlite().prepare(sql).all();
    return rows.map((r) => ({
      id: String(r.id),
      staffId: String(r.staff_id),
      dayOfWeek: Number(r.day_of_week),
      startTime: String(r.start_time),
      endTime: String(r.end_time),
      isWorking: Boolean(r.is_working),
    }));
  },

  async updateStaffAvailability(
    staffId: string,
    days: Array<{
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      isWorking: boolean;
    }>
  ): Promise<StaffAvailability[]> {
    for (const d of days) {
      if (d.dayOfWeek < 0 || d.dayOfWeek > 6) {
        throw new Error("Invalid day of week.");
      }
      if (!isValidTimeHHMM(d.startTime) || !isValidTimeHHMM(d.endTime)) {
        throw new Error("Invalid start or end time (HH:MM).");
      }
      if (d.isWorking && timeToMinutes(d.startTime) >= timeToMinutes(d.endTime)) {
        throw new Error("Start time must be earlier than end time.");
      }
    }

    if (isPgMode()) {
      const pool = getPgPool();
      for (const d of days) {
        await pool.query(
          `INSERT INTO staff_availability (id, staff_id, day_of_week, start_time, end_time, is_working)
           VALUES ($1,$2,$3,$4,$5,$6)
           ON CONFLICT (staff_id, day_of_week)
           DO UPDATE SET start_time = EXCLUDED.start_time, end_time = EXCLUDED.end_time, is_working = EXCLUDED.is_working`,
          [`avl-${staffId}-${d.dayOfWeek}`, staffId, d.dayOfWeek, d.startTime, d.endTime, d.isWorking]
        );
      }
    } else {
      const sqlite = getSqlite();
      const stmt = sqlite.prepare(
        `INSERT INTO staff_availability (id, staff_id, day_of_week, start_time, end_time, is_working)
         VALUES (?,?,?,?,?,?)
         ON CONFLICT(staff_id, day_of_week)
         DO UPDATE SET start_time = excluded.start_time, end_time = excluded.end_time, is_working = excluded.is_working`
      );
      for (const d of days) {
        stmt.run(
          `avl-${staffId}-${d.dayOfWeek}`,
          staffId,
          d.dayOfWeek,
          d.startTime,
          d.endTime,
          d.isWorking ? 1 : 0
        );
      }
    }
    return this.getStaffAvailability(staffId);
  },

  async getHolidays(): Promise<SalonHoliday[]> {
    const sql = "SELECT * FROM salon_holidays ORDER BY holiday_date ASC";
    const rows = isPgMode()
      ? (await getPgPool().query(sql)).rows
      : getSqlite().prepare(sql).all();
    return rows.map((r) => ({
      id: String(r.id),
      holidayDate: String(r.holiday_date).slice(0, 10),
      title: String(r.title),
      reason: String(r.reason ?? ""),
      isFullDay: Boolean(r.is_full_day),
    }));
  },

  async createHoliday(input: {
    holidayDate: string;
    title: string;
    reason?: string;
  }): Promise<SalonHoliday> {
    const id = uid("hol");
    const now = new Date().toISOString();
    if (isPgMode()) {
      await getPgPool().query(
        `INSERT INTO salon_holidays (id, holiday_date, title, reason, is_full_day, created_at)
         VALUES ($1,$2,$3,$4,TRUE,$5)`,
        [id, input.holidayDate, input.title, input.reason || "", now]
      );
    } else {
      getSqlite()
        .prepare(
          `INSERT INTO salon_holidays (id, holiday_date, title, reason, is_full_day, created_at)
           VALUES (?,?,?,?,1,?)`
        )
        .run(id, input.holidayDate, input.title, input.reason || "", now);
    }
    return {
      id,
      holidayDate: input.holidayDate,
      title: input.title,
      reason: input.reason || "",
      isFullDay: true,
    };
  },

  async deleteHoliday(id: string): Promise<void> {
    if (isPgMode()) {
      await getPgPool().query("DELETE FROM salon_holidays WHERE id = $1", [id]);
    } else {
      getSqlite().prepare("DELETE FROM salon_holidays WHERE id = ?").run(id);
    }
  },

  async getAvailableSlots(params: {
    date: string;
    serviceId: string;
    staffId?: string;
  }): Promise<{
    isHoliday: boolean;
    holidayTitle?: string;
    slots: AvailableSlot[];
  }> {
    const { date, serviceId, staffId } = params;
    const service = await this.getServiceById(serviceId);
    if (!service || !service.isAvailable) {
      return { isHoliday: false, slots: [] };
    }

    const holidays = await this.getHolidays();
    const holiday = holidays.find((h) => h.holidayDate === date && h.isFullDay);
    if (holiday) {
      return { isHoliday: true, holidayTitle: holiday.title, slots: [] };
    }

    const colomboToday = getColomboToday();
    if (date < colomboToday) {
      return { isHoliday: false, slots: [] };
    }

    const settings = await this.getSiteSettings();
    const interval = settings.slotIntervalMinutes || 30;
    const dayOfWeek = getDayOfWeekFromDateStr(date);

    const activeStaff = await this.getStaff(true);
    const candidateStaff =
      staffId && staffId !== "any"
        ? activeStaff.filter((s) => s.id === staffId)
        : activeStaff;

    if (candidateStaff.length === 0) {
      return { isHoliday: false, slots: [] };
    }

    const allAvailability = await this.getStaffAvailability();
    const existingAppts = await this.getAppointments({
      date,
      statuses: ["pending", "confirmed"],
    });

    const minAllowedStart =
      date === colomboToday
        ? timeToMinutes(getColomboCurrentTime()) + 30
        : -1;

    const slotMap = new Map<string, AvailableSlot>();

    for (const member of candidateStaff) {
      const avail = allAvailability.find(
        (a) => a.staffId === member.id && a.dayOfWeek === dayOfWeek
      );
      if (!avail || !avail.isWorking) continue;

      const workStart = timeToMinutes(avail.startTime);
      const workEnd = timeToMinutes(avail.endTime);
      const memberAppts = existingAppts
        .filter((a) => a.staffId === member.id)
        .map((a) => ({
          start: timeToMinutes(a.startTime),
          end: timeToMinutes(a.endTime),
        }));

      for (
        let t = workStart;
        t + service.durationMinutes <= workEnd;
        t += interval
      ) {
        if (t <= minAllowedStart) continue;
        const slotEnd = t + service.durationMinutes;
        const overlaps = memberAppts.some(
          (a) => t < a.end && slotEnd > a.start
        );
        if (overlaps) continue;

        const startStr = minutesToTime(t);
        if (!slotMap.has(startStr)) {
          slotMap.set(startStr, {
            startTime: startStr,
            endTime: minutesToTime(slotEnd),
            displayLabel: format12HourTime(startStr),
            staffId: member.id,
            staffName: member.name,
          });
        }
      }
    }

    const slots = Array.from(slotMap.values()).sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
    return { isHoliday: false, slots };
  },

  async createAppointment(input: {
    serviceId: string;
    staffId?: string;
    appointmentDate: string;
    startTime: string; // HH:MM (24h Asia/Colombo)
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    notes?: string;
  }): Promise<Appointment> {
    if (!isValidTimeHHMM(input.startTime)) {
      throw new BookingConflictError("Invalid appointment start time.", 400);
    }
    const colomboToday = getColomboToday();
    if (input.appointmentDate < colomboToday) {
      throw new BookingConflictError(
        "Cannot book an appointment in the past (Asia/Colombo).",
        400
      );
    }
    if (
      input.appointmentDate === colomboToday &&
      timeToMinutes(input.startTime) <=
        timeToMinutes(getColomboCurrentTime()) + 15
    ) {
      throw new BookingConflictError(
        "Please select a time slot at least 15 minutes from now in Sri Lanka time.",
        400
      );
    }

    const service = await this.getServiceById(input.serviceId);
    if (!service || !service.isAvailable) {
      throw new BookingConflictError(
        "The selected service is unavailable.",
        400
      );
    }

    const settings = await this.getSiteSettings();
    const bookingMode: BookingMode = settings.bookingAutoConfirm
      ? "instant"
      : "request";
    const initialStatus: AppointmentStatus =
      bookingMode === "instant" ? "confirmed" : "pending";

    const startMin = timeToMinutes(input.startTime);
    const endMin = startMin + service.durationMinutes;
    const endTime = minutesToTime(endMin);
    const dayOfWeek = getDayOfWeekFromDateStr(input.appointmentDate);

    const id = uid("apt");
    const ntfId = uid("ntf");
    const bookingRef = `CG-${input.appointmentDate.slice(0, 4)}-${crypto
      .randomInt(1000, 9999)
      .toString()}`;
    const now = new Date().toISOString();
    const ntfSubject = `Appointment ${initialStatus === "confirmed" ? "Confirmed" : "Received"} (${bookingRef})`;
    const ntfMessage = `${service.title} on ${input.appointmentDate} at ${format12HourTime(input.startTime)} (Asia/Colombo).`;

    if (isPgMode()) {
      const pool = getPgPool();
      const client = await pool.connect();
      try {
        await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");

        const holRes = await client.query(
          "SELECT title FROM salon_holidays WHERE holiday_date = $1 AND is_full_day = TRUE LIMIT 1",
          [input.appointmentDate]
        );
        if (holRes.rows[0]) {
          throw new BookingConflictError(
            `Studio is closed on ${input.appointmentDate} (${holRes.rows[0].title}).`,
            409
          );
        }

        const requestedStaff =
          input.staffId && input.staffId !== "any" ? [input.staffId] : null;
        const staffRes = await client.query(
          requestedStaff
            ? "SELECT id, name FROM staff WHERE id = $1 AND is_active = TRUE"
            : "SELECT id, name FROM staff WHERE is_active = TRUE ORDER BY sort_order ASC",
          requestedStaff ?? []
        );

        let chosenStaffId: string | null = null;
        for (const st of staffRes.rows) {
          const avlRes = await client.query(
            "SELECT * FROM staff_availability WHERE staff_id = $1 AND day_of_week = $2 AND is_working = TRUE LIMIT 1",
            [st.id, dayOfWeek]
          );
          const avl = avlRes.rows[0];
          if (!avl) continue;
          if (
            startMin < timeToMinutes(avl.start_time) ||
            endMin > timeToMinutes(avl.end_time)
          ) {
            continue;
          }

          const conflictRes = await client.query(
            `SELECT start_time, end_time FROM appointments
             WHERE staff_id = $1 AND appointment_date = $2 AND status IN ('pending','confirmed')`,
            [st.id, input.appointmentDate]
          );
          const overlaps = conflictRes.rows.some((r) => {
            const eStart = timeToMinutes(String(r.start_time));
            const eEnd = timeToMinutes(String(r.end_time));
            return startMin < eEnd && endMin > eStart;
          });
          if (!overlaps) {
            chosenStaffId = String(st.id);
            break;
          }
        }

        if (!chosenStaffId) {
          throw new BookingConflictError(
            "This time slot is no longer available. Please choose another slot.",
            409
          );
        }

        const startIso = toColomboIso(input.appointmentDate, input.startTime);
        const endIso = toColomboIso(input.appointmentDate, endTime);

        await client.query(
          `INSERT INTO appointments (id, booking_ref, service_id, staff_id, customer_name, customer_phone, customer_email, notes, appointment_date, start_time, end_time, slot_range, duration_minutes, price_lkr_snapshot, booking_mode, status, payment_status, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,tstzrange($12::timestamptz,$13::timestamptz,'[)'),$14,$15,$16,$17,'pay_at_studio',$18,$18)`,
          [
            id,
            bookingRef,
            service.id,
            chosenStaffId,
            input.customerName,
            input.customerPhone,
            input.customerEmail,
            input.notes || "",
            input.appointmentDate,
            input.startTime,
            endTime,
            startIso,
            endIso,
            service.durationMinutes,
            service.priceLkr,
            bookingMode,
            initialStatus,
            now,
          ]
        );

        await client.query(
          `INSERT INTO notifications (id, channel, recipient, subject, message, related_booking_ref, status, created_at)
           VALUES ($1,'booking', $2, $3, $4, $5, 'queued', $6)`,
          [
            ntfId,
            input.customerEmail,
            ntfSubject,
            ntfMessage,
            bookingRef,
            now,
          ]
        );

        await client.query("COMMIT");
      } catch (err: unknown) {
        await client.query("ROLLBACK");
        if (
          err &&
          typeof err === "object" &&
          "code" in err &&
          (err as { code?: string }).code === "23P01"
        ) {
          throw new BookingConflictError(
            "This specialist time slot was just reserved. Please select another slot.",
            409
          );
        }
        throw err;
      } finally {
        client.release();
      }
    } else {
      const sqlite = getSqlite();
      sqlite.exec("BEGIN IMMEDIATE;");
      try {
        const hol = sqlite
          .prepare(
            "SELECT title FROM salon_holidays WHERE holiday_date = ? AND is_full_day = 1 LIMIT 1"
          )
          .get(input.appointmentDate) as { title: string } | undefined;
        if (hol) {
          throw new BookingConflictError(
            `Studio is closed on ${input.appointmentDate} (${hol.title}).`,
            409
          );
        }

        const staffRows =
          input.staffId && input.staffId !== "any"
            ? sqlite
                .prepare(
                  "SELECT id, name FROM staff WHERE id = ? AND is_active = 1"
                )
                .all(input.staffId)
            : sqlite
                .prepare(
                  "SELECT id, name FROM staff WHERE is_active = 1 ORDER BY sort_order ASC"
                )
                .all();

        let chosenStaffId: string | null = null;
        for (const st of staffRows) {
          const avl = sqlite
            .prepare(
              "SELECT * FROM staff_availability WHERE staff_id = ? AND day_of_week = ? AND is_working = 1 LIMIT 1"
            )
            .get(String(st.id), dayOfWeek) as
            | { start_time: string; end_time: string }
            | undefined;
          if (!avl) continue;
          if (
            startMin < timeToMinutes(avl.start_time) ||
            endMin > timeToMinutes(avl.end_time)
          ) {
            continue;
          }

          const existing = sqlite
            .prepare(
              `SELECT start_time, end_time FROM appointments
               WHERE staff_id = ? AND appointment_date = ? AND status IN ('pending','confirmed')`
            )
            .all(String(st.id), input.appointmentDate);

          const overlaps = existing.some((r) => {
            const eStart = timeToMinutes(String(r.start_time));
            const eEnd = timeToMinutes(String(r.end_time));
            return startMin < eEnd && endMin > eStart;
          });
          if (!overlaps) {
            chosenStaffId = String(st.id);
            break;
          }
        }

        if (!chosenStaffId) {
          throw new BookingConflictError(
            "This time slot is no longer available. Please choose another slot.",
            409
          );
        }

        sqlite
          .prepare(
            `INSERT INTO appointments (id, booking_ref, service_id, staff_id, customer_name, customer_phone, customer_email, notes, appointment_date, start_time, end_time, duration_minutes, price_lkr_snapshot, booking_mode, status, payment_status, created_at, updated_at)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'pay_at_studio',?,?)`
          )
          .run(
            id,
            bookingRef,
            service.id,
            chosenStaffId,
            input.customerName,
            input.customerPhone,
            input.customerEmail,
            input.notes || "",
            input.appointmentDate,
            input.startTime,
            endTime,
            service.durationMinutes,
            service.priceLkr,
            bookingMode,
            initialStatus,
            now,
            now
          );

        sqlite
          .prepare(
            `INSERT INTO notifications (id, channel, recipient, subject, message, related_booking_ref, status, created_at)
             VALUES (?,'booking',?,?,?,?, 'queued', ?)`
          )
          .run(
            ntfId,
            input.customerEmail,
            ntfSubject,
            ntfMessage,
            bookingRef,
            now
          );

        sqlite.exec("COMMIT;");
      } catch (err) {
        sqlite.exec("ROLLBACK;");
        throw err;
      }
    }

    if (process.env.RESEND_API_KEY) {
      void dispatchEmailNotification({
        to: input.customerEmail,
        subject: ntfSubject,
        message: ntfMessage,
      }).then(async (res) => {
        if (isPgMode()) {
          await getPgPool()
            .query("UPDATE notifications SET status = $1 WHERE id = $2", [
              res.status,
              ntfId,
            ])
            .catch(() => undefined);
        } else {
          try {
            getSqlite()
              .prepare("UPDATE notifications SET status = ? WHERE id = ?")
              .run(res.status, ntfId);
          } catch {
            // ignore
          }
        }
      });
    }

    const created = (await this.getAppointmentByRef(bookingRef))!;
    void syncToDirectus("appointments", "POST", id, {
      id,
      booking_ref: bookingRef,
      appointment_date: input.appointmentDate,
      start_time: input.startTime,
      status: initialStatus,
    });
    return created;
  },

  async getAppointments(filters?: {
    date?: string;
    status?: string;
    statuses?: AppointmentStatus[];
  }): Promise<Appointment[]> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    if (filters?.date) {
      params.push(filters.date);
      conditions.push(
        isPgMode()
          ? `a.appointment_date = $${params.length}`
          : "a.appointment_date = ?"
      );
    }
    if (filters?.status && filters.status !== "all") {
      params.push(filters.status);
      conditions.push(
        isPgMode() ? `a.status = $${params.length}` : "a.status = ?"
      );
    }
    if (filters?.statuses && filters.statuses.length > 0) {
      const placeholders = filters.statuses.map((st) => {
        params.push(st);
        return isPgMode() ? `$${params.length}` : "?";
      });
      conditions.push(`a.status IN (${placeholders.join(",")})`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const sql = `
      SELECT a.*, s.title AS service_title, st.name AS staff_name
      FROM appointments a
      JOIN services s ON s.id = a.service_id
      JOIN staff st ON st.id = a.staff_id
      ${where}
      ORDER BY a.appointment_date DESC, a.start_time ASC
    `;
    const rows = isPgMode()
      ? (await getPgPool().query(sql, params)).rows
      : getSqlite()
          .prepare(sql)
          .all(...params);
    return rows.map(mapAppointment);
  },

  async getAppointmentByRef(bookingRef: string): Promise<Appointment | null> {
    const sql = `
      SELECT a.*, s.title AS service_title, st.name AS staff_name
      FROM appointments a
      JOIN services s ON s.id = a.service_id
      JOIN staff st ON st.id = a.staff_id
      WHERE UPPER(a.booking_ref) = UPPER(${isPgMode() ? "$1" : "?"})
      LIMIT 1
    `;
    if (isPgMode()) {
      const res = await getPgPool().query(sql, [bookingRef.trim()]);
      return res.rows[0] ? mapAppointment(res.rows[0]) : null;
    }
    const row = getSqlite().prepare(sql).get(bookingRef.trim());
    return row ? mapAppointment(row) : null;
  },

  async getAppointmentById(id: string): Promise<Appointment | null> {
    const sql = `
      SELECT a.*, s.title AS service_title, st.name AS staff_name
      FROM appointments a
      JOIN services s ON s.id = a.service_id
      JOIN staff st ON st.id = a.staff_id
      WHERE a.id = ${isPgMode() ? "$1" : "?"}
      LIMIT 1
    `;
    if (isPgMode()) {
      const res = await getPgPool().query(sql, [id]);
      return res.rows[0] ? mapAppointment(res.rows[0]) : null;
    }
    const row = getSqlite().prepare(sql).get(id);
    return row ? mapAppointment(row) : null;
  },

  async updateAppointment(
    id: string,
    updates: Partial<{
      status: AppointmentStatus;
      appointmentDate: string;
      startTime: string;
      staffId: string;
      notes: string;
      paymentStatus: Appointment["paymentStatus"];
    }>
  ): Promise<Appointment | null> {
    const existing = await this.getAppointmentById(id);
    if (!existing) return null;

    const nextDate = updates.appointmentDate ?? existing.appointmentDate;
    const nextStart = updates.startTime ?? existing.startTime;
    const nextStaff = updates.staffId ?? existing.staffId;
    const nextStatus = updates.status ?? existing.status;
    const nextNotes = updates.notes ?? existing.notes;
    const nextPaymentStatus = updates.paymentStatus ?? existing.paymentStatus;

    if (!isValidTimeHHMM(nextStart)) {
      throw new BookingConflictError("Invalid appointment start time.", 400);
    }

    const endMin = timeToMinutes(nextStart) + existing.durationMinutes;
    const nextEnd = minutesToTime(endMin);
    const now = new Date().toISOString();

    const dateOrStaffChanged =
      nextDate !== existing.appointmentDate ||
      nextStart !== existing.startTime ||
      nextStaff !== existing.staffId;

    if (
      dateOrStaffChanged &&
      (nextStatus === "pending" || nextStatus === "confirmed")
    ) {
      const holidays = await this.getHolidays();
      const hol = holidays.find(
        (h) => h.holidayDate === nextDate && h.isFullDay
      );
      if (hol) {
        throw new BookingConflictError(
          `Cannot move appointment to salon holiday (${hol.title}).`,
          409
        );
      }

      const dayOfWeek = getDayOfWeekFromDateStr(nextDate);
      const staffAvl = await this.getStaffAvailability(nextStaff);
      const dayAvl = staffAvl.find((a) => a.dayOfWeek === dayOfWeek);
      const nStart = timeToMinutes(nextStart);
      if (
        !dayAvl ||
        !dayAvl.isWorking ||
        nStart < timeToMinutes(dayAvl.startTime) ||
        endMin > timeToMinutes(dayAvl.endTime)
      ) {
        throw new BookingConflictError(
          "Selected specialist is not available on that day or outside working hours.",
          409
        );
      }

      const sameDayAppts = await this.getAppointments({
        date: nextDate,
        statuses: ["pending", "confirmed"],
      });
      const conflict = sameDayAppts.some(
        (a) =>
          a.id !== id &&
          a.staffId === nextStaff &&
          nStart < timeToMinutes(a.endTime) &&
          endMin > timeToMinutes(a.startTime)
      );
      if (conflict) {
        throw new BookingConflictError(
          "Selected specialist already has an overlapping appointment at that time.",
          409
        );
      }
    }

    if (isPgMode()) {
      const startIso = toColomboIso(nextDate, nextStart);
      const endIso = toColomboIso(nextDate, nextEnd);
      try {
        await getPgPool().query(
          `UPDATE appointments SET status=$1, appointment_date=$2, start_time=$3, end_time=$4, slot_range=tstzrange($5::timestamptz,$6::timestamptz,'[)'), staff_id=$7, notes=$8, payment_status=$9, updated_at=$10 WHERE id=$11`,
          [
            nextStatus,
            nextDate,
            nextStart,
            nextEnd,
            startIso,
            endIso,
            nextStaff,
            nextNotes,
            nextPaymentStatus,
            now,
            id,
          ]
        );
      } catch (err: unknown) {
        if (
          err &&
          typeof err === "object" &&
          "code" in err &&
          (err as { code?: string }).code === "23P01"
        ) {
          throw new BookingConflictError(
            "Selected specialist already has an overlapping appointment at that time.",
            409
          );
        }
        throw err;
      }
    } else {
      getSqlite()
        .prepare(
          `UPDATE appointments SET status=?, appointment_date=?, start_time=?, end_time=?, staff_id=?, notes=?, payment_status=?, updated_at=? WHERE id=?`
        )
        .run(
          nextStatus,
          nextDate,
          nextStart,
          nextEnd,
          nextStaff,
          nextNotes,
          nextPaymentStatus,
          now,
          id
        );
    }

    if (updates.status && updates.status !== existing.status) {
      await this.createNotification({
        channel: "booking",
        recipient: existing.customerEmail,
        subject: `Appointment ${nextStatus.toUpperCase()} (${existing.bookingRef})`,
        message: `Your appointment ${existing.bookingRef} on ${nextDate} at ${format12HourTime(nextStart)} is now ${nextStatus}.`,
        relatedBookingRef: existing.bookingRef,
      });
    } else if (dateOrStaffChanged) {
      await this.createNotification({
        channel: "booking",
        recipient: existing.customerEmail,
        subject: `Appointment Rescheduled (${existing.bookingRef})`,
        message: `Your appointment ${existing.bookingRef} has been rescheduled to ${nextDate} at ${format12HourTime(nextStart)} (Asia/Colombo).`,
        relatedBookingRef: existing.bookingRef,
      });
    }

    void syncToDirectus("appointments", "PATCH", id, {
      status: nextStatus,
      appointment_date: nextDate,
      start_time: nextStart,
      staff_id: nextStaff,
      payment_status: nextPaymentStatus,
    });

    return this.getAppointmentById(id);
  },

  async getGalleryCategories(): Promise<GalleryCategory[]> {
    const sql = "SELECT * FROM gallery_categories ORDER BY sort_order ASC";
    const rows = isPgMode()
      ? (await getPgPool().query(sql)).rows
      : getSqlite().prepare(sql).all();
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      slug: String(r.slug),
      sortOrder: Number(r.sort_order ?? 0),
    }));
  },

  async createGalleryCategory(name: string): Promise<GalleryCategory> {
    const id = uid("gcat");
    const slug = slugify(name);
    if (isPgMode()) {
      await getPgPool().query(
        "INSERT INTO gallery_categories (id, name, slug, sort_order) VALUES ($1,$2,$3,50)",
        [id, name, slug]
      );
    } else {
      getSqlite()
        .prepare(
          "INSERT INTO gallery_categories (id, name, slug, sort_order) VALUES (?,?,?,50)"
        )
        .run(id, name, slug);
    }
    return { id, name, slug, sortOrder: 50 };
  },

  async getGallery(opts?: {
    categorySlug?: string;
    featuredOnly?: boolean;
  }): Promise<GalleryItem[]> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    if (opts?.categorySlug && opts.categorySlug !== "all") {
      params.push(opts.categorySlug);
      conditions.push(
        isPgMode() ? `c.slug = $${params.length}` : "c.slug = ?"
      );
    }
    if (opts?.featuredOnly) {
      conditions.push(isPgMode() ? "g.is_featured = TRUE" : "g.is_featured = 1");
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const sql = `
      SELECT g.*, c.name AS category_name, c.slug AS category_slug
      FROM gallery g
      JOIN gallery_categories c ON c.id = g.category_id
      ${where}
      ORDER BY g.sort_order ASC, g.created_at DESC
    `;
    const rows = isPgMode()
      ? (await getPgPool().query(sql, params)).rows
      : getSqlite()
          .prepare(sql)
          .all(...params);
    return rows.map(mapGalleryItem);
  },

  async createGalleryItem(input: {
    categoryId: string;
    title: string;
    caption?: string;
    mediaType: "image" | "video";
    mediaUrl: string;
    thumbnailUrl?: string;
    isBeforeAfter?: boolean;
    beforeImageUrl?: string;
    afterImageUrl?: string;
    isFeatured?: boolean;
  }): Promise<GalleryItem> {
    const id = uid("gal");
    const now = new Date().toISOString();
    if (isPgMode()) {
      await getPgPool().query(
        `INSERT INTO gallery (id, category_id, title, caption, media_type, media_url, thumbnail_url, is_before_after, before_image_url, after_image_url, is_featured, sort_order, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,0,$12)`,
        [
          id,
          input.categoryId,
          input.title,
          input.caption || "",
          input.mediaType,
          input.mediaUrl,
          input.thumbnailUrl || "",
          input.isBeforeAfter ?? false,
          input.beforeImageUrl || "",
          input.afterImageUrl || "",
          input.isFeatured ?? false,
          now,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `INSERT INTO gallery (id, category_id, title, caption, media_type, media_url, thumbnail_url, is_before_after, before_image_url, after_image_url, is_featured, sort_order, created_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,0,?)`
        )
        .run(
          id,
          input.categoryId,
          input.title,
          input.caption || "",
          input.mediaType,
          input.mediaUrl,
          input.thumbnailUrl || "",
          input.isBeforeAfter ? 1 : 0,
          input.beforeImageUrl || "",
          input.afterImageUrl || "",
          input.isFeatured ? 1 : 0,
          now
        );
    }
    const items = await this.getGallery();
    return items.find((g) => g.id === id)!;
  },

  async updateGalleryItem(
    id: string,
    updates: Partial<{
      categoryId: string;
      title: string;
      caption: string;
      mediaUrl: string;
      thumbnailUrl: string;
      isBeforeAfter: boolean;
      beforeImageUrl: string;
      afterImageUrl: string;
      isFeatured: boolean;
      sortOrder: number;
    }>
  ): Promise<GalleryItem | null> {
    const all = await this.getGallery();
    const existing = all.find((g) => g.id === id);
    if (!existing) return null;
    const next = { ...existing, ...updates };
    if (isPgMode()) {
      await getPgPool().query(
        `UPDATE gallery SET category_id=$1, title=$2, caption=$3, media_url=$4, thumbnail_url=$5, is_before_after=$6, before_image_url=$7, after_image_url=$8, is_featured=$9, sort_order=$10 WHERE id=$11`,
        [
          next.categoryId,
          next.title,
          next.caption,
          next.mediaUrl,
          next.thumbnailUrl,
          next.isBeforeAfter,
          next.beforeImageUrl,
          next.afterImageUrl,
          next.isFeatured,
          next.sortOrder,
          id,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `UPDATE gallery SET category_id=?, title=?, caption=?, media_url=?, thumbnail_url=?, is_before_after=?, before_image_url=?, after_image_url=?, is_featured=?, sort_order=? WHERE id=?`
        )
        .run(
          next.categoryId,
          next.title,
          next.caption,
          next.mediaUrl,
          next.thumbnailUrl,
          next.isBeforeAfter ? 1 : 0,
          next.beforeImageUrl,
          next.afterImageUrl,
          next.isFeatured ? 1 : 0,
          next.sortOrder,
          id
        );
    }
    const updated = await this.getGallery();
    return updated.find((g) => g.id === id) ?? null;
  },

  async reorderGalleryItems(orderedIds: string[]): Promise<void> {
    if (isPgMode()) {
      const pool = getPgPool();
      for (let i = 0; i < orderedIds.length; i++) {
        await pool.query("UPDATE gallery SET sort_order = $1 WHERE id = $2", [
          i + 1,
          orderedIds[i],
        ]);
      }
      return;
    }
    const sqlite = getSqlite();
    const stmt = sqlite.prepare("UPDATE gallery SET sort_order = ? WHERE id = ?");
    for (let i = 0; i < orderedIds.length; i++) {
      stmt.run(i + 1, orderedIds[i]);
    }
  },

  async deleteGalleryItem(id: string): Promise<void> {
    if (isPgMode()) {
      await getPgPool().query("DELETE FROM gallery WHERE id = $1", [id]);
    } else {
      getSqlite().prepare("DELETE FROM gallery WHERE id = ?").run(id);
    }
  },

  async getReviews(opts?: { includeAll?: boolean }): Promise<{
    reviews: Review[];
    stats: {
      totalApproved: number;
      averageRating: number;
      distribution: Record<number, number>;
    };
  }> {
    const where = opts?.includeAll ? "" : "WHERE r.status = 'approved'";
    const sql = `
      SELECT r.*, s.title AS service_title
      FROM reviews r
      LEFT JOIN services s ON s.id = r.service_id
      ${where}
      ORDER BY r.created_at DESC
    `;
    const rows = isPgMode()
      ? (await getPgPool().query(sql)).rows
      : getSqlite().prepare(sql).all();
    const reviews = rows.map(mapReview);
    const approved = reviews.filter((r) => r.status === "approved");
    const totalApproved = approved.length;
    const sum = approved.reduce((acc, r) => acc + r.rating, 0);
    const averageRating =
      totalApproved > 0 ? Math.round((sum / totalApproved) * 10) / 10 : 0;
    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of approved) {
      if (distribution[r.rating] !== undefined) {
        distribution[r.rating] += 1;
      }
    }
    return {
      reviews,
      stats: { totalApproved, averageRating, distribution },
    };
  },

  async submitReview(input: {
    customerName: string;
    customerEmail?: string;
    serviceId?: string | null;
    bookingRef?: string;
    rating: number;
    comment: string;
  }): Promise<Review> {
    const id = uid("rev");
    const now = new Date().toISOString();
    if (isPgMode()) {
      await getPgPool().query(
        `INSERT INTO reviews (id, customer_name, customer_email, service_id, booking_ref, rating, comment, status, is_featured, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'pending',FALSE,$8)`,
        [
          id,
          input.customerName,
          input.customerEmail || "",
          input.serviceId || null,
          input.bookingRef || "",
          input.rating,
          input.comment,
          now,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `INSERT INTO reviews (id, customer_name, customer_email, service_id, booking_ref, rating, comment, status, is_featured, created_at)
           VALUES (?,?,?,?,?,?,?,'pending',0,?)`
        )
        .run(
          id,
          input.customerName,
          input.customerEmail || "",
          input.serviceId || null,
          input.bookingRef || "",
          input.rating,
          input.comment,
          now
        );
    }
    const { reviews } = await this.getReviews({ includeAll: true });
    return reviews.find((r) => r.id === id)!;
  },

  async moderateReview(
    id: string,
    status: ReviewStatus,
    isFeatured?: boolean
  ): Promise<Review | null> {
    const now = new Date().toISOString();
    if (isPgMode()) {
      await getPgPool().query(
        `UPDATE reviews SET status=$1, is_featured=COALESCE($2, is_featured), moderated_at=$3 WHERE id=$4`,
        [status, isFeatured ?? null, now, id]
      );
    } else {
      if (typeof isFeatured === "boolean") {
        getSqlite()
          .prepare(
            "UPDATE reviews SET status=?, is_featured=?, moderated_at=? WHERE id=?"
          )
          .run(status, isFeatured ? 1 : 0, now, id);
      } else {
        getSqlite()
          .prepare("UPDATE reviews SET status=?, moderated_at=? WHERE id=?")
          .run(status, now, id);
      }
    }
    const { reviews } = await this.getReviews({ includeAll: true });
    return reviews.find((r) => r.id === id) ?? null;
  },

  async deleteReview(id: string): Promise<void> {
    if (isPgMode()) {
      await getPgPool().query("DELETE FROM reviews WHERE id = $1", [id]);
    } else {
      getSqlite().prepare("DELETE FROM reviews WHERE id = ?").run(id);
    }
  },

  async getOffers(opts?: { activeOnly?: boolean }): Promise<Offer[]> {
    const today = getColomboToday();
    const where = opts?.activeOnly
      ? isPgMode()
        ? `WHERE is_active = TRUE AND expiry_date >= '${today}'`
        : `WHERE is_active = 1 AND expiry_date >= '${today}'`
      : "";
    const sql = `SELECT * FROM offers ${where} ORDER BY created_at DESC`;
    const rows = isPgMode()
      ? (await getPgPool().query(sql)).rows
      : getSqlite().prepare(sql).all();
    return rows.map(mapOffer);
  },

  async createOffer(input: {
    title: string;
    badgeLabel?: string;
    description: string;
    imageUrl?: string;
    originalPriceLkr: number;
    offerPriceLkr: number;
    startDate: string;
    expiryDate: string;
    isActive?: boolean;
    linkedServiceId?: string | null;
  }): Promise<Offer> {
    const id = uid("off");
    const slug = `${slugify(input.title)}-${crypto.randomBytes(2).toString("hex")}`;
    const now = new Date().toISOString();
    const img = input.imageUrl || "/images/service-bridal.jpg";
    if (isPgMode()) {
      await getPgPool().query(
        `INSERT INTO offers (id, title, slug, badge_label, description, image_url, original_price_lkr, offer_price_lkr, start_date, expiry_date, is_active, linked_service_id, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [
          id,
          input.title,
          slug,
          input.badgeLabel || "Seasonal Offer",
          input.description,
          img,
          input.originalPriceLkr,
          input.offerPriceLkr,
          input.startDate,
          input.expiryDate,
          input.isActive ?? true,
          input.linkedServiceId || null,
          now,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `INSERT INTO offers (id, title, slug, badge_label, description, image_url, original_price_lkr, offer_price_lkr, start_date, expiry_date, is_active, linked_service_id, created_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
        )
        .run(
          id,
          input.title,
          slug,
          input.badgeLabel || "Seasonal Offer",
          input.description,
          img,
          input.originalPriceLkr,
          input.offerPriceLkr,
          input.startDate,
          input.expiryDate,
          (input.isActive ?? true) ? 1 : 0,
          input.linkedServiceId || null,
          now
        );
    }
    const all = await this.getOffers();
    return all.find((o) => o.id === id)!;
  },

  async updateOffer(
    id: string,
    updates: Partial<Offer>
  ): Promise<Offer | null> {
    const all = await this.getOffers();
    const existing = all.find((o) => o.id === id);
    if (!existing) return null;
    const next = { ...existing, ...updates };
    if (isPgMode()) {
      await getPgPool().query(
        `UPDATE offers SET title=$1, badge_label=$2, description=$3, image_url=$4, original_price_lkr=$5, offer_price_lkr=$6, start_date=$7, expiry_date=$8, is_active=$9, linked_service_id=$10 WHERE id=$11`,
        [
          next.title,
          next.badgeLabel,
          next.description,
          next.imageUrl,
          next.originalPriceLkr,
          next.offerPriceLkr,
          next.startDate,
          next.expiryDate,
          next.isActive,
          next.linkedServiceId,
          id,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `UPDATE offers SET title=?, badge_label=?, description=?, image_url=?, original_price_lkr=?, offer_price_lkr=?, start_date=?, expiry_date=?, is_active=?, linked_service_id=? WHERE id=?`
        )
        .run(
          next.title,
          next.badgeLabel,
          next.description,
          next.imageUrl,
          next.originalPriceLkr,
          next.offerPriceLkr,
          next.startDate,
          next.expiryDate,
          next.isActive ? 1 : 0,
          next.linkedServiceId,
          id
        );
    }
    return next;
  },

  async deleteOffer(id: string): Promise<void> {
    if (isPgMode()) {
      await getPgPool().query("DELETE FROM offers WHERE id = $1", [id]);
    } else {
      getSqlite().prepare("DELETE FROM offers WHERE id = ?").run(id);
    }
  },

  async getHomepageContent(): Promise<HomepageContent> {
    const row = isPgMode()
      ? (await getPgPool().query("SELECT * FROM homepage_content WHERE id='main' LIMIT 1"))
          .rows[0]
      : getSqlite()
          .prepare("SELECT * FROM homepage_content WHERE id='main' LIMIT 1")
          .get();
    if (!row) return SEED_HOMEPAGE;
    return {
      id: "main",
      heroHeading: String(row.hero_heading),
      heroSubheading: String(row.hero_subheading),
      heroImageUrl: String(row.hero_image_url),
      heroPrimaryCta: String(row.hero_primary_cta),
      heroSecondaryCta: String(row.hero_secondary_cta),
      promoBannerText: String(row.promo_banner_text),
      promoBannerActive: Boolean(row.promo_banner_active),
      introHeading: String(row.intro_heading),
      introBody: String(row.intro_body),
      aboutHeading: String(row.about_heading),
      aboutBody: String(row.about_body),
      aboutStory: String(row.about_story),
      aboutMission: String(row.about_mission),
      aboutVision: String(row.about_vision),
      aboutValues: parseJsonArray(row.about_values, SEED_HOMEPAGE.aboutValues),
      aboutImageUrl: String(row.about_image_url),
      whyChooseItems: parseJsonArray(
        row.why_choose_items,
        SEED_HOMEPAGE.whyChooseItems
      ),
      bridalShowcaseHeading: String(row.bridal_showcase_heading),
      bridalShowcaseBody: String(row.bridal_showcase_body),
      updatedAt: String(row.updated_at),
    };
  },

  async updateHomepageContent(
    updates: Partial<HomepageContent>
  ): Promise<HomepageContent> {
    const existing = await this.getHomepageContent();
    const next = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    if (isPgMode()) {
      await getPgPool().query(
        `UPDATE homepage_content SET hero_heading=$1, hero_subheading=$2, hero_image_url=$3, hero_primary_cta=$4, hero_secondary_cta=$5, promo_banner_text=$6, promo_banner_active=$7, intro_heading=$8, intro_body=$9, about_heading=$10, about_body=$11, about_story=$12, about_mission=$13, about_vision=$14, about_values=$15, about_image_url=$16, why_choose_items=$17, bridal_showcase_heading=$18, bridal_showcase_body=$19, updated_at=$20 WHERE id='main'`,
        [
          next.heroHeading,
          next.heroSubheading,
          next.heroImageUrl,
          next.heroPrimaryCta,
          next.heroSecondaryCta,
          next.promoBannerText,
          next.promoBannerActive,
          next.introHeading,
          next.introBody,
          next.aboutHeading,
          next.aboutBody,
          next.aboutStory,
          next.aboutMission,
          next.aboutVision,
          JSON.stringify(next.aboutValues),
          next.aboutImageUrl,
          JSON.stringify(next.whyChooseItems),
          next.bridalShowcaseHeading,
          next.bridalShowcaseBody,
          next.updatedAt,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `UPDATE homepage_content SET hero_heading=?, hero_subheading=?, hero_image_url=?, hero_primary_cta=?, hero_secondary_cta=?, promo_banner_text=?, promo_banner_active=?, intro_heading=?, intro_body=?, about_heading=?, about_body=?, about_story=?, about_mission=?, about_vision=?, about_values=?, about_image_url=?, why_choose_items=?, bridal_showcase_heading=?, bridal_showcase_body=?, updated_at=? WHERE id='main'`
        )
        .run(
          next.heroHeading,
          next.heroSubheading,
          next.heroImageUrl,
          next.heroPrimaryCta,
          next.heroSecondaryCta,
          next.promoBannerText,
          next.promoBannerActive ? 1 : 0,
          next.introHeading,
          next.introBody,
          next.aboutHeading,
          next.aboutBody,
          next.aboutStory,
          next.aboutMission,
          next.aboutVision,
          JSON.stringify(next.aboutValues),
          next.aboutImageUrl,
          JSON.stringify(next.whyChooseItems),
          next.bridalShowcaseHeading,
          next.bridalShowcaseBody,
          next.updatedAt
        );
    }
    void syncToDirectus("homepage_content", "PATCH", "main", next);
    return next;
  },

  async getSiteSettings(): Promise<SiteSettings> {
    const row = isPgMode()
      ? (await getPgPool().query("SELECT * FROM site_settings WHERE id='main' LIMIT 1"))
          .rows[0]
      : getSqlite()
          .prepare("SELECT * FROM site_settings WHERE id='main' LIMIT 1")
          .get();
    if (!row) return SEED_SETTINGS;
    return {
      id: "main",
      studioName: String(row.studio_name),
      address: String(row.address),
      cityCountry: String(row.city_country),
      phone: String(row.phone),
      whatsappNumber: String(row.whatsapp_number),
      email: String(row.email),
      businessHours: parseJsonArray(
        row.business_hours,
        SEED_SETTINGS.businessHours
      ),
      bookingAutoConfirm: Boolean(row.booking_auto_confirm),
      slotIntervalMinutes: Number(row.slot_interval_minutes ?? 30),
      instagramUrl: String(row.instagram_url ?? ""),
      facebookUrl: String(row.facebook_url ?? ""),
      tiktokUrl: String(row.tiktok_url ?? ""),
      youtubeUrl: String(row.youtube_url ?? ""),
      googleMapsEmbedUrl: String(row.google_maps_embed_url ?? ""),
      updatedAt: String(row.updated_at),
    };
  },

  async updateSiteSettings(
    updates: Partial<SiteSettings>
  ): Promise<SiteSettings> {
    const existing = await this.getSiteSettings();
    const next = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    if (isPgMode()) {
      await getPgPool().query(
        `UPDATE site_settings SET studio_name=$1, address=$2, city_country=$3, phone=$4, whatsapp_number=$5, email=$6, business_hours=$7, booking_auto_confirm=$8, slot_interval_minutes=$9, instagram_url=$10, facebook_url=$11, tiktok_url=$12, youtube_url=$13, google_maps_embed_url=$14, updated_at=$15 WHERE id='main'`,
        [
          next.studioName,
          next.address,
          next.cityCountry,
          next.phone,
          next.whatsappNumber,
          next.email,
          JSON.stringify(next.businessHours),
          next.bookingAutoConfirm,
          next.slotIntervalMinutes,
          next.instagramUrl,
          next.facebookUrl,
          next.tiktokUrl,
          next.youtubeUrl,
          next.googleMapsEmbedUrl,
          next.updatedAt,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `UPDATE site_settings SET studio_name=?, address=?, city_country=?, phone=?, whatsapp_number=?, email=?, business_hours=?, booking_auto_confirm=?, slot_interval_minutes=?, instagram_url=?, facebook_url=?, tiktok_url=?, youtube_url=?, google_maps_embed_url=?, updated_at=? WHERE id='main'`
        )
        .run(
          next.studioName,
          next.address,
          next.cityCountry,
          next.phone,
          next.whatsappNumber,
          next.email,
          JSON.stringify(next.businessHours),
          next.bookingAutoConfirm ? 1 : 0,
          next.slotIntervalMinutes,
          next.instagramUrl,
          next.facebookUrl,
          next.tiktokUrl,
          next.youtubeUrl,
          next.googleMapsEmbedUrl,
          next.updatedAt
        );
    }
    void syncToDirectus("site_settings", "PATCH", "main", next);
    return next;
  },

  async getInquiries(): Promise<Inquiry[]> {
    const sql = "SELECT * FROM inquiries ORDER BY created_at DESC";
    const rows = isPgMode()
      ? (await getPgPool().query(sql)).rows
      : getSqlite().prepare(sql).all();
    return rows.map((r) => ({
      id: String(r.id),
      customerName: String(r.customer_name),
      customerPhone: String(r.customer_phone),
      customerEmail: String(r.customer_email ?? ""),
      message: String(r.message),
      status: String(r.status) as Inquiry["status"],
      createdAt: String(r.created_at),
    }));
  },

  async createInquiry(input: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    message: string;
  }): Promise<Inquiry> {
    const id = uid("inq");
    const now = new Date().toISOString();
    if (isPgMode()) {
      await getPgPool().query(
        `INSERT INTO inquiries (id, customer_name, customer_phone, customer_email, message, status, created_at)
         VALUES ($1,$2,$3,$4,$5,'new',$6)`,
        [
          id,
          input.customerName,
          input.customerPhone,
          input.customerEmail || "",
          input.message,
          now,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `INSERT INTO inquiries (id, customer_name, customer_phone, customer_email, message, status, created_at)
           VALUES (?,?,?,?,?,'new',?)`
        )
        .run(
          id,
          input.customerName,
          input.customerPhone,
          input.customerEmail || "",
          input.message,
          now
        );
    }
    return {
      id,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail || "",
      message: input.message,
      status: "new",
      createdAt: now,
    };
  },

  async updateInquiryStatus(
    id: string,
    status: Inquiry["status"]
  ): Promise<void> {
    if (isPgMode()) {
      await getPgPool().query("UPDATE inquiries SET status=$1 WHERE id=$2", [
        status,
        id,
      ]);
    } else {
      getSqlite()
        .prepare("UPDATE inquiries SET status=? WHERE id=?")
        .run(status, id);
    }
  },

  async getNotifications(): Promise<NotificationLog[]> {
    const sql =
      "SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50";
    const rows = isPgMode()
      ? (await getPgPool().query(sql)).rows
      : getSqlite().prepare(sql).all();
    return rows.map((r) => ({
      id: String(r.id),
      channel: String(r.channel),
      recipient: String(r.recipient),
      subject: String(r.subject),
      message: String(r.message),
      relatedBookingRef: String(r.related_booking_ref ?? ""),
      status: String(r.status) as NotificationLog["status"],
      createdAt: String(r.created_at),
    }));
  },

  async createNotification(input: {
    channel: string;
    recipient: string;
    subject: string;
    message: string;
    relatedBookingRef?: string;
  }): Promise<void> {
    const id = uid("ntf");
    const now = new Date().toISOString();
    const dispatch = await dispatchEmailNotification({
      to: input.recipient,
      subject: input.subject,
      message: input.message,
    });
    const status = dispatch.status;
    if (isPgMode()) {
      await getPgPool().query(
        `INSERT INTO notifications (id, channel, recipient, subject, message, related_booking_ref, status, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          id,
          input.channel,
          input.recipient,
          input.subject,
          input.message,
          input.relatedBookingRef || "",
          status,
          now,
        ]
      );
    } else {
      getSqlite()
        .prepare(
          `INSERT INTO notifications (id, channel, recipient, subject, message, related_booking_ref, status, created_at)
           VALUES (?,?,?,?,?,?,?,?)`
        )
        .run(
          id,
          input.channel,
          input.recipient,
          input.subject,
          input.message,
          input.relatedBookingRef || "",
          status,
          now
        );
    }
  },

  async getDashboardOverview() {
    const today = getColomboToday();
    const [appointments, services, gallery, reviewsData, inquiries] =
      await Promise.all([
        this.getAppointments(),
        this.getServices({ includeUnavailable: true }),
        this.getGallery(),
        this.getReviews({ includeAll: true }),
        this.getInquiries(),
      ]);

    const todaysBookings = appointments.filter(
      (a) =>
        a.appointmentDate === today &&
        a.status !== "cancelled" &&
        a.status !== "rejected"
    ).length;

    const pendingBookings = appointments.filter(
      (a) => a.status === "pending"
    ).length;
    const confirmedBookings = appointments.filter(
      (a) => a.status === "confirmed"
    ).length;

    return {
      todayColombo: today,
      totalBookings: appointments.length,
      todaysBookings,
      pendingBookings,
      confirmedBookings,
      activeServices: services.filter((s) => s.isAvailable).length,
      totalServices: services.length,
      galleryCount: gallery.length,
      totalReviews: reviewsData.stats.totalApproved,
      pendingReviews: reviewsData.reviews.filter((r) => r.status === "pending")
        .length,
      averageRating: reviewsData.stats.averageRating,
      newInquiries: inquiries.filter((i) => i.status === "new").length,
    };
  },
};
