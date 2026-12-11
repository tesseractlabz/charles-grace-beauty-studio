/**
 * Directus CMS Bootstrap Script
 * Registers Charles & Grace Beauty Studio collections and metadata in Directus
 * when DIRECTUS_URL and DIRECTUS_STATIC_TOKEN are provided.
 *
 * Usage: node directus/setup-directus.mjs
 */

const DIRECTUS_URL = process.env.DIRECTUS_URL;
const DIRECTUS_TOKEN = process.env.DIRECTUS_STATIC_TOKEN;

if (!DIRECTUS_URL || !DIRECTUS_TOKEN) {
  console.error(
    "Missing DIRECTUS_URL or DIRECTUS_STATIC_TOKEN environment variables."
  );
  console.error(
    "Set them in .env.local and run: node directus/setup-directus.mjs"
  );
  process.exit(1);
}

const collections = [
  { collection: "staff", note: "Studio stylists and bridal artists" },
  { collection: "service_categories", note: "Official 6 service categories" },
  { collection: "services", note: "Salon services and pricing" },
  { collection: "staff_availability", note: "Weekly staff working hours" },
  { collection: "salon_holidays", note: "Closed dates and holidays" },
  { collection: "appointments", note: "Customer appointments (Asia/Colombo)" },
  { collection: "gallery_categories", note: "Portfolio categories" },
  { collection: "gallery", note: "Images, videos, and before/after items" },
  { collection: "reviews", note: "Moderated customer reviews" },
  { collection: "offers", note: "Seasonal offers and bridal packages" },
  { collection: "homepage_content", singleton: true, note: "Homepage & About editorial copy" },
  { collection: "site_settings", singleton: true, note: "Contact info, hours, social URLs" },
  { collection: "inquiries", note: "Contact form messages" },
  { collection: "notifications", note: "Booking notification log" },
];

async function directusRequest(path, method = "GET", body) {
  const res = await fetch(`${DIRECTUS_URL.replace(/\/$/, "")}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${DIRECTUS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok && res.status !== 409) {
    throw new Error(`Directus ${method} ${path} failed (${res.status}): ${text}`);
  }
  return text ? JSON.parse(text) : null;
}

async function main() {
  console.log(`Registering collections on Directus: ${DIRECTUS_URL}`);
  const existing = await directusRequest("/collections");
  const existingNames = new Set((existing?.data || []).map((c) => c.collection));

  for (const col of collections) {
    if (existingNames.has(col.collection)) {
      console.log(`  [exists] ${col.collection}`);
      continue;
    }
    await directusRequest("/collections", "POST", {
      collection: col.collection,
      meta: {
        singleton: Boolean(col.singleton),
        note: col.note,
        icon: "spa",
      },
      schema: {},
    });
    console.log(`  [created] ${col.collection}`);
  }
  console.log("Directus Studio collection registration complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
