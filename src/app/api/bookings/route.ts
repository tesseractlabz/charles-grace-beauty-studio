import { NextResponse } from "next/server";
import { z } from "zod";
import { BookingConflictError, db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { isValidTimeHHMM } from "@/lib/colombo-time";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const createBookingSchema = z.object({
  serviceId: z.string().min(1, "Please select a service."),
  staffId: z.string().optional().default("any"),
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid date (YYYY-MM-DD)."),
  startTime: z
    .string()
    .refine(isValidTimeHHMM, "Please choose a valid time slot (HH:MM)."),
  customerName: z.string().trim().min(2, "Full name is required.").max(100),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Please enter a valid Sri Lanka or international phone number.")
    .max(25),
  customerEmail: z
    .string()
    .trim()
    .email("Please enter a valid email address."),
  notes: z.string().max(600).optional().default(""),
});

export async function GET(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || undefined;
  const status = searchParams.get("status") || undefined;
  const appointments = await db.getAppointments({ date, status });
  return NextResponse.json({ appointments });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`book:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many booking requests. Please wait a moment." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid booking data." },
      { status: 400 }
    );
  }

  try {
    const appointment = await db.createAppointment(parsed.data);
    return NextResponse.json({ appointment }, { status: 201 });
  } catch (err) {
    if (err instanceof BookingConflictError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Unable to complete appointment reservation." },
      { status: 500 }
    );
  }
}
