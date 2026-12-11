import { NextResponse } from "next/server";
import { z } from "zod";
import { BookingConflictError, db } from "@/lib/db";
import {
  getColomboCurrentTime,
  getColomboToday,
  isValidTimeHHMM,
  timeToMinutes,
} from "@/lib/colombo-time";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const lookupSchema = z.object({
  bookingRef: z.string().trim().min(4),
  contact: z.string().trim().min(3),
  action: z.enum(["view", "cancel", "reschedule"]).default("view"),
  newDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  newTime: z
    .string()
    .refine(isValidTimeHHMM, "Invalid time format (HH:MM)")
    .optional(),
});

function normalizeDigits(val: string) {
  return val.replace(/\D/g, "");
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`lookup:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many lookup requests. Please wait a moment." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide both your Booking Reference and Email or Phone." },
      { status: 400 }
    );
  }

  const appt = await db.getAppointmentByRef(parsed.data.bookingRef);
  if (!appt) {
    return NextResponse.json(
      { error: "No appointment found with that reference." },
      { status: 404 }
    );
  }

  const contactNorm = parsed.data.contact.toLowerCase();
  const emailMatch = appt.customerEmail.toLowerCase() === contactNorm;
  const phoneDigits = normalizeDigits(parsed.data.contact);
  const phoneMatch =
    phoneDigits.length >= 7 &&
    normalizeDigits(appt.customerPhone).endsWith(phoneDigits.slice(-9));

  if (!emailMatch && !phoneMatch) {
    return NextResponse.json(
      { error: "Contact details do not match this booking reference." },
      { status: 403 }
    );
  }

  if (parsed.data.action === "view") {
    return NextResponse.json({ appointment: appt });
  }

  if (
    appt.status === "cancelled" ||
    appt.status === "completed" ||
    appt.status === "rejected"
  ) {
    return NextResponse.json(
      { error: `This appointment is already ${appt.status}.` },
      { status: 400 }
    );
  }

  if (parsed.data.action === "cancel") {
    const updated = await db.updateAppointment(appt.id, {
      status: "cancelled",
    });
    return NextResponse.json({ appointment: updated });
  }

  if (!parsed.data.newDate || !parsed.data.newTime) {
    return NextResponse.json(
      { error: "Please provide a new date and time slot to reschedule." },
      { status: 400 }
    );
  }

  const colomboToday = getColomboToday();
  if (parsed.data.newDate < colomboToday) {
    return NextResponse.json(
      { error: "Cannot reschedule an appointment into the past (Asia/Colombo)." },
      { status: 400 }
    );
  }
  if (
    parsed.data.newDate === colomboToday &&
    timeToMinutes(parsed.data.newTime) <=
      timeToMinutes(getColomboCurrentTime()) + 15
  ) {
    return NextResponse.json(
      {
        error:
          "Please select a time slot at least 15 minutes from now in Sri Lanka time.",
      },
      { status: 400 }
    );
  }

  try {
    const updated = await db.updateAppointment(appt.id, {
      appointmentDate: parsed.data.newDate,
      startTime: parsed.data.newTime,
    });
    return NextResponse.json({ appointment: updated });
  } catch (err) {
    if (err instanceof BookingConflictError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Unable to reschedule appointment." },
      { status: 500 }
    );
  }
}
