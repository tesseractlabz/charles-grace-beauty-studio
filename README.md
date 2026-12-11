# Charles & Grace Beauty Studio

Production-ready, Dubai-inspired luxury beauty salon platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **PostgreSQL**, **Directus CMS**, and **Cloudinary**.

**Studio Details**
- **Business Name:** Charles & Grace Beauty Studio
- **Address:** No. 77B, Manning Place, Wellawatte, Colombo 6, Sri Lanka
- **Phone / WhatsApp:** `077 625 8462` (`+94 77 625 8462`)
- **Email:** `priyankacharles06@gmail.com`
- **Timezone:** `Asia/Colombo` (UTC+05:30)

---

## Architecture Overview

- **Frontend:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide icons.
- **Database Layer (`src/lib/db/index.ts`):**
  - **Production PostgreSQL:** Full schema (`database/schema.sql`) with `btree_gist` `EXCLUDE USING gist` constraint preventing overlapping staff appointments at the database level, plus `SERIALIZABLE` transactions.
  - **Zero-Config Local Mode:** When `DATABASE_URL` is omitted, runs automatically on Node.js native transactional SQLite (`./data/studio.db`) with `BEGIN IMMEDIATE` serialization so every feature works out of the box.
- **Directus CMS (`src/lib/directus.ts`, `directus/setup-directus.mjs`):** Mirrors CMS and operational mutations when `DIRECTUS_URL` and `DIRECTUS_STATIC_TOKEN` are set.
- **Media Management (`src/lib/cloudinary.ts`):** Uses Cloudinary auto-optimized image/video uploads when `CLOUDINARY_*` keys are present, with automatic local storage fallback (`./public/uploads`) during local development.
- **Owner Auth & RBAC (`src/lib/auth.ts`):** HTTP-only signed JWT session cookies (`jose` HS256) and `bcryptjs` password verification protecting `/admin` and all administrative API routes.

---

## Features Implemented

### Public Website
- `/` — Transparent-to-Deep-Burgundy glass navigation bar, full-bleed bridal hero (`"Beauty, Defined by Elegance."`), brand introduction, signature services across all 6 categories, about preview, Why Choose Charles & Grace, bridal showcase with interactive Before/After transformation slider, featured gallery, seasonal offers, genuine verified reviews, studio social links (configured by owner), Google Maps embed, and contact inquiry form.
- `/about` — Brand story, mission, vision, core values, interior gallery, and specialist profiles.
- `/services` — All 6 categories (`Bridal Makeup`, `Hair Care`, `Beauty Care`, `Skin Care`, `Nail Care`, `Makeup Artist`) with editable placeholder LKR rates, multi-image preview modal, and direct booking links.
- `/gallery` — Masonry portfolio with category & photo/video filters, interactive Before/After comparison slider, lazy loading, and full-screen lightbox.
- `/booking` — 7-step online reservation wizard with live server-side availability in `Asia/Colombo`, holiday & closed-day blocking, double-booking prevention, unique `CG-YYYY-XXXX` reference generation, and self-service reschedule/cancel lookup.
- `/offers` — Seasonal offers & bridal packages with validity dates and direct booking links.
- `/reviews` — Rating breakdown, verified owner-approved reviews only (zero fabricated reviews), and moderated submission form.
- `/contact` — Colombo 6 studio details, Google Maps embed, click-to-call, WhatsApp button, editable business hours, dynamic social links, and inquiry form.

### Mobile-First Owner Dashboard (`/admin`)
- Protected by `/admin/login`.
- Bottom touch-friendly mobile navigation + full desktop sidebar:
  1. **Overview** — Live KPIs, infrastructure integration status, and notification log.
  2. **Bookings** — Filter by date/status; confirm, reject, complete, cancel, or reschedule (with conflict validation).
  3. **Services** — Add services, edit rates/descriptions/durations, upload service photos from phone, toggle active/featured, delete/archive.
  4. **Gallery** — Mobile photo & video upload, category creation, replace media, reorder up/down, delete.
  5. **Homepage & About CMS** — Live-edit hero heading, description, hero image, promo banner, story, mission, and vision.
  6. **Offers** — Create, publish/unpublish, and delete offers.
  7. **Reviews** — Approve, hide, or reject genuine customer submissions.
  8. **Settings, Team, Holidays & Inquiries** — Update contact details, auto-confirm toggle, social links, staff roster, salon holidays, and customer inquiries.

---

## Setup & Commands

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env.local` and update secrets:
   ```bash
   cp .env.example .env.local
   ```

3. **Optional: PostgreSQL & Directus Setup**
   ```bash
   psql "$DATABASE_URL" -f database/schema.sql
   psql "$DATABASE_URL" -f database/seed.sql
   node directus/setup-directus.mjs
   ```

4. **Run locally**
   ```bash
   npm run dev
   ```
   - Website: `http://localhost:3000`
   - Owner Login: `http://localhost:3000/admin/login`
   - Default Owner Email: `priyankacharles06@gmail.com`
   - Default Initial Password: `CharlesGrace2026!` (override via `OWNER_INITIAL_PASSWORD` in `.env.local`)

5. **Typecheck, Build & Test**
   ```bash
   npx tsc --noEmit
   npm run build
   node tests/verify-api.mjs
   ```

See [docs/API.md](docs/API.md) for the complete REST API reference.
