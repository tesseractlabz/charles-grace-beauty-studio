# Charles & Grace Beauty Studio — API Documentation

All endpoints validate inputs via `zod`, enforce Sri Lanka time (`Asia/Colombo`), and return structured JSON `{ error: string }` on failures.

## Public Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health check, Colombo date, and integration status |
| `GET` | `/api/services` | List categories & available services (`?category=...&featured=true`) |
| `GET` | `/api/staff` | List active studio specialists |
| `GET` | `/api/holidays` | List salon holidays |
| `GET` | `/api/availability` | Compute open slots (`?date=YYYY-MM-DD&serviceId=...&staffId=...`) |
| `POST` | `/api/bookings` | Create appointment with server-side ACID conflict protection (`409` on double-booking) |
| `POST` | `/api/bookings/lookup` | Customer self-service view / reschedule / cancel (`bookingRef` + matching `contact`) |
| `GET` | `/api/gallery` | List gallery categories & media (`?category=...&featured=true`) |
| `GET` | `/api/reviews` | List approved reviews + verified rating statistics |
| `POST` | `/api/reviews` | Submit a new review (saved as `pending` for owner moderation) |
| `GET` | `/api/offers` | List active, non-expired offers |
| `GET` | `/api/content` | Fetch homepage & about editorial CMS content |
| `GET` | `/api/settings` | Fetch studio contact info, hours, and configured social URLs |
| `POST` | `/api/inquiries` | Submit contact inquiry |

## Owner-Authenticated Endpoints (Requires `cg_owner_session` cookie)

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/auth/login` | Authenticate studio owner (`email`, `password`) |
| `POST` | `/api/auth/logout` | Clear owner session cookie |
| `GET` | `/api/dashboard/overview` | Studio KPIs, integration status, recent notifications |
| `GET` | `/api/bookings` | List all appointments (`?date=...&status=...`) |
| `PATCH` | `/api/bookings/[id]` | Confirm, reject, complete, cancel, or reschedule appointment |
| `POST/PATCH/DELETE` | `/api/services` & `/api/services/[id]` | Create, update prices/details, toggle availability, or archive/delete services |
| `POST/PATCH/DELETE` | `/api/gallery` & `/api/gallery/[id]` | Create categories, add/replace/delete gallery media |
| `POST` | `/api/gallery/reorder` | Persist ordered gallery item IDs |
| `PATCH` | `/api/reviews/[id]` | Moderate review (`approved`, `rejected`, `hidden`) |
| `POST/PATCH/DELETE` | `/api/offers` & `/api/offers/[id]` | Create, publish/unpublish, or delete offers |
| `PATCH` | `/api/content` | Update hero, promo banner, and about editorial content |
| `PATCH` | `/api/settings` | Update studio phone, hours, booking auto-confirm, and social links |
| `POST/PATCH` | `/api/staff` & `/api/staff/[id]` | Add or toggle specialists |
| `POST/DELETE` | `/api/holidays` & `/api/holidays/[id]` | Block or unblock studio holiday dates |
| `GET/PATCH` | `/api/inquiries` & `/api/inquiries/[id]` | View and update contact inquiry statuses |
| `POST` | `/api/upload` | Multipart image/video upload (Cloudinary or local `/public/uploads`) |
