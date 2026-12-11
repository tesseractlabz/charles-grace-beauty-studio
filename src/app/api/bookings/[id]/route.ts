import { NextResponse } from "next/server";
import { z } from "zod";
import { BookingConflictError, db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { isValidTimeHHMM } from "@/lib/colombo-time";

const updateBookingSchema = z.object({
  status: z
    .enum(["pending", "confirmed", "rejected", "cancelled", "completed"])
    .optional(),
  paymentStatus: z
    .enum(["pay_at_studio", "deposit_pending", "paid"])
    .optional(),
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  startTime: z
    .string()
    .refine(isValidTimeHHMM, "Invalid time slot (HH:MM)")
    .optional(),
  staffId: z.string().min(1).optional(),
  notes: z.string().max(600).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload" },
      { status: 400 }
    );
  }

  try {
    const appointment = await db.updateAppointment(id, parsed.data);
    if (!appointment) {
      return NextResponse.json(
        { error: "Appointment not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ appointment });
  } catch (err) {
    if (err instanceof BookingConflictError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Failed to update appointment." },
      { status: 500 }
    );
  }
}
