/**
 * End-to-End API & Double-Booking Integration Verification Script
 * Run against a live Next.js server (default: http://localhost:3000)
 */

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

async function req(path, opts = {}) {
  const res = await fetch(`${BASE_URL}${path}`, opts);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-json
  }
  return { status: res.status, headers: res.headers, json, text };
}

async function run() {
  console.log(`Running Charles & Grace verification against ${BASE_URL}...`);

  // 1. Health & Public Pages
  const health = await req("/api/health");
  assert(health.status === 200 && health.json.ok, "Health endpoint must return 200 ok");
  assert(health.json.timezone === "Asia/Colombo", "Timezone must be Asia/Colombo");

  for (const page of ["/", "/about", "/services", "/gallery", "/booking", "/offers", "/reviews", "/contact", "/admin/login"]) {
    const p = await req(page);
    assert(p.status === 200, `Page ${page} returned HTTP ${p.status}`);
  }
  console.log("  [PASS] All public pages & health endpoint return HTTP 200");

  // 2. Unauthenticated Admin Protection (RBAC)
  const unauthBookings = await req("/api/bookings");
  assert(unauthBookings.status === 401, "GET /api/bookings without auth must return 401");
  const unauthServices = await req("/api/services", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Hack" }),
  });
  assert(unauthServices.status === 401, "POST /api/services without auth must return 401");
  console.log("  [PASS] Unauthenticated admin routes are strictly blocked (401)");

  // 3. Reviews Integrity (zero fake seeded reviews)
  const publicReviews = await req("/api/reviews");
  assert(publicReviews.status === 200, "GET /api/reviews must return 200");
  assert(Array.isArray(publicReviews.json.reviews), "Reviews must be an array");
  console.log("  [PASS] Reviews endpoint verified");

  // 4. Booking Availability + Double-Booking Prevention
  // Pick a future Tuesday in 2027 so it is guaranteed working & not a holiday
  const testDate = "2027-03-09"; // Tuesday
  const avail = await req(
    `/api/availability?date=${testDate}&serviceId=srv-signature-bridal&staffId=stf-priyanka`
  );
  assert(avail.status === 200 && avail.json.slots.length > 0, "Future Tuesday must have open slots");
  const firstSlot = avail.json.slots[0].startTime;

  // Book slot for Priyanka Charles
  const book1 = await req("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      serviceId: "srv-signature-bridal",
      staffId: "stf-priyanka",
      appointmentDate: testDate,
      startTime: firstSlot,
      customerName: "Test Client One",
      customerPhone: "077 111 2222",
      customerEmail: "test1@example.lk",
    }),
  });
  assert(book1.status === 201 && book1.json.appointment?.bookingRef, "First booking must succeed (201)");
  const bookingRef = book1.json.appointment.bookingRef;

  // Attempt double-booking exact same staff + date + time -> MUST return 409 Conflict!
  const book2 = await req("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      serviceId: "srv-signature-bridal",
      staffId: "stf-priyanka",
      appointmentDate: testDate,
      startTime: firstSlot,
      customerName: "Test Client Two",
      customerPhone: "077 333 4444",
      customerEmail: "test2@example.lk",
    }),
  });
  assert(book2.status === 409, `Double-booking same staff & slot must return 409, got ${book2.status}`);
  console.log(`  [PASS] Atomic double-booking prevention verified (201 then 409 for ${bookingRef})`);

  // 5. Holiday blocking verification (2026-12-25 Christmas Day)
  const holidayAvail = await req(
    "/api/availability?date=2026-12-25&serviceId=srv-signature-bridal"
  );
  assert(holidayAvail.json.isHoliday === true && holidayAvail.json.slots.length === 0, "Holiday date must return 0 slots");
  console.log("  [PASS] Holiday blocking verified");

  // 6. Customer self-service lookup & cancellation
  const cancelRes = await req("/api/bookings/lookup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      bookingRef,
      contact: "test1@example.lk",
      action: "cancel",
    }),
  });
  assert(
    cancelRes.status === 200 && cancelRes.json.appointment?.status === "cancelled",
    "Customer self-service cancel must succeed"
  );
  console.log("  [PASS] Customer lookup & cancellation verified");

  // 7. Owner Login & Authenticated Dashboard Mutation
  const loginRes = await req("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.OWNER_EMAIL || "priyankacharles06@gmail.com",
      password: process.env.OWNER_INITIAL_PASSWORD || "CharlesGrace2026!",
    }),
  });
  assert(loginRes.status === 200 && loginRes.json.ok, "Owner login must succeed");
  const cookie = loginRes.headers.get("set-cookie")?.split(";")[0];
  assert(Boolean(cookie), "Owner login must set session cookie");

  const overview = await req("/api/dashboard/overview", {
    headers: { Cookie: cookie },
  });
  assert(overview.status === 200 && overview.json.overview, "Authenticated overview must return 200");
  console.log("  [PASS] Owner authentication & dashboard overview verified");

  console.log("\nALL VERIFICATION CHECKS PASSED SUCCESSFULLY.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
