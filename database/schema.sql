-- ==============================================================================
-- Charles & Grace Beauty Studio — Production PostgreSQL Schema
-- Includes btree_gist exclusion constraints to prevent double-booking at DB level.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Users (Owner & Studio Managers)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'manager', 'staff')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Staff Profiles
CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  specialty TEXT NOT NULL DEFAULT '',
  avatar_url TEXT NOT NULL DEFAULT '/images/staff-lead.jpg',
  phone TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Service Categories
CREATE TABLE IF NOT EXISTS service_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Services
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  main_image TEXT NOT NULL,
  additional_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  price_lkr INTEGER NOT NULL CHECK (price_lkr >= 0),
  is_placeholder_price BOOLEAN NOT NULL DEFAULT TRUE,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes >= 15 AND duration_minutes <= 600),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_services_category ON services(category_id, is_available);

-- 5. Staff Weekly Availability (0 = Sunday .. 6 = Saturday)
CREATE TABLE IF NOT EXISTS staff_availability (
  id TEXT PRIMARY KEY,
  staff_id TEXT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TEXT NOT NULL, -- HH:MM (24h Asia/Colombo)
  end_time TEXT NOT NULL,   -- HH:MM (24h Asia/Colombo)
  is_working BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(staff_id, day_of_week)
);

-- 6. Salon Holidays & Unavailable Dates
CREATE TABLE IF NOT EXISTS salon_holidays (
  id TEXT PRIMARY KEY,
  holiday_date DATE NOT NULL UNIQUE,
  title TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  is_full_day BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Appointments (with DB-level non-overlapping constraint per staff)
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  booking_ref TEXT NOT NULL UNIQUE,
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  staff_id TEXT NOT NULL REFERENCES staff(id) ON DELETE RESTRICT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  appointment_date DATE NOT NULL,
  start_time TEXT NOT NULL, -- HH:MM (24h Asia/Colombo)
  end_time TEXT NOT NULL,   -- HH:MM (24h Asia/Colombo)
  slot_range TSTZRANGE NOT NULL,
  duration_minutes INTEGER NOT NULL,
  price_lkr_snapshot INTEGER NOT NULL,
  booking_mode TEXT NOT NULL DEFAULT 'instant' CHECK (booking_mode IN ('instant', 'request')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'cancelled', 'completed')),
  payment_status TEXT NOT NULL DEFAULT 'pay_at_studio' CHECK (payment_status IN ('pay_at_studio', 'deposit_pending', 'paid')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT no_overlapping_staff_appointments
    EXCLUDE USING gist (staff_id WITH =, slot_range WITH &&)
    WHERE (status IN ('pending', 'confirmed'))
);
CREATE INDEX IF NOT EXISTS idx_appointments_date_status ON appointments(appointment_date, status);
CREATE INDEX IF NOT EXISTS idx_appointments_ref ON appointments(booking_ref);

-- 8. Gallery Categories
CREATE TABLE IF NOT EXISTS gallery_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Gallery (Photos, Videos, Before/After Comparisons)
CREATE TABLE IF NOT EXISTS gallery (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES gallery_categories(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  media_url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL DEFAULT '',
  is_before_after BOOLEAN NOT NULL DEFAULT FALSE,
  before_image_url TEXT NOT NULL DEFAULT '',
  after_image_url TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_gallery_sort ON gallery(sort_order ASC, created_at DESC);

-- 10. Genuine Customer Reviews (Moderated by Owner)
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  service_id TEXT REFERENCES services(id) ON DELETE SET NULL,
  booking_ref TEXT NOT NULL DEFAULT '',
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'hidden')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  moderated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews(status, created_at DESC);

-- 11. Offers & Bridal/Seasonal Packages
CREATE TABLE IF NOT EXISTS offers (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  badge_label TEXT NOT NULL DEFAULT 'Seasonal Offer',
  description TEXT NOT NULL,
  image_url TEXT NOT NULL DEFAULT '/images/service-bridal.jpg',
  original_price_lkr INTEGER NOT NULL CHECK (original_price_lkr >= 0),
  offer_price_lkr INTEGER NOT NULL CHECK (offer_price_lkr >= 0),
  start_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  linked_service_id TEXT REFERENCES services(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Homepage & About Content (Singleton Row id = 'main')
CREATE TABLE IF NOT EXISTS homepage_content (
  id TEXT PRIMARY KEY DEFAULT 'main',
  hero_heading TEXT NOT NULL,
  hero_subheading TEXT NOT NULL,
  hero_image_url TEXT NOT NULL,
  hero_primary_cta TEXT NOT NULL,
  hero_secondary_cta TEXT NOT NULL,
  promo_banner_text TEXT NOT NULL DEFAULT '',
  promo_banner_active BOOLEAN NOT NULL DEFAULT FALSE,
  intro_heading TEXT NOT NULL,
  intro_body TEXT NOT NULL,
  about_heading TEXT NOT NULL,
  about_body TEXT NOT NULL,
  about_story TEXT NOT NULL,
  about_mission TEXT NOT NULL,
  about_vision TEXT NOT NULL,
  about_values JSONB NOT NULL DEFAULT '[]'::jsonb,
  about_image_url TEXT NOT NULL,
  why_choose_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  bridal_showcase_heading TEXT NOT NULL,
  bridal_showcase_body TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Site Settings (Singleton Row id = 'main')
CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'main',
  studio_name TEXT NOT NULL,
  address TEXT NOT NULL,
  city_country TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  email TEXT NOT NULL,
  business_hours JSONB NOT NULL DEFAULT '[]'::jsonb,
  booking_auto_confirm BOOLEAN NOT NULL DEFAULT TRUE,
  slot_interval_minutes INTEGER NOT NULL DEFAULT 30,
  instagram_url TEXT NOT NULL DEFAULT '',
  facebook_url TEXT NOT NULL DEFAULT '',
  tiktok_url TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL DEFAULT '',
  google_maps_embed_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Customer Contact Inquiries
CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Notifications Log
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL DEFAULT 'system',
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  related_booking_ref TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
