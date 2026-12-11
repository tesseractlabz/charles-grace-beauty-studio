/**
 * Sri Lanka Time (Asia/Colombo, UTC+05:30) utilities and currency formatters.
 * All appointment dates and times are normalized to Asia/Colombo regardless of server timezone.
 */

export const STUDIO_TIMEZONE = "Asia/Colombo";
export const COLOMBO_OFFSET = "+05:30";

/** Returns current YYYY-MM-DD in Asia/Colombo. */
export function getColomboToday(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: STUDIO_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

/** Returns current HH:MM (24h, 00-23) in Asia/Colombo. */
export function getColomboCurrentTime(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: STUDIO_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const h = parts.find((p) => p.type === "hour")?.value ?? "09";
  const m = parts.find((p) => p.type === "minute")?.value ?? "00";
  return `${h}:${m}`;
}

/** Validates 24-hour HH:MM time string (00:00 .. 23:59). */
export function isValidTimeHHMM(hhmm: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(hhmm)) return false;
  const [h, m] = hhmm.split(":").map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

/** Returns 0 (Sun) .. 6 (Sat) for a YYYY-MM-DD date string. */
export function getDayOfWeekFromDateStr(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  // Use UTC noon to avoid any DST/timezone boundary shifts
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
}

/** Converts HH:MM (24h) to minutes since midnight. */
export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Converts minutes since midnight to HH:MM (24h). */
export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Formats 24h HH:MM into 12-hour AM/PM display (e.g., "10:30 AM"). */
export function format12HourTime(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(":").map(Number);
  const period = hRaw >= 12 ? "PM" : "AM";
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${String(h12).padStart(2, "0")}:${String(mRaw).padStart(2, "0")} ${period}`;
}

/** Formats ISO-8601 Asia/Colombo timestamp string from YYYY-MM-DD and HH:MM. */
export function toColomboIso(dateStr: string, hhmm: string): string {
  return `${dateStr}T${hhmm}:00${COLOMBO_OFFSET}`;
}

/** Formats LKR currency cleanly with tabular commas. */
export function formatLkr(amount: number, isPlaceholder = false): string {
  const formatted = new Intl.NumberFormat("en-LK", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `LKR ${formatted}${isPlaceholder ? "*" : ""}`;
}

/** Formats YYYY-MM-DD nicely for Sri Lanka display. */
export function formatDisplayDate(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("en-LK", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
}
