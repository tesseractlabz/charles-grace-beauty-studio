import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { isValidTimeHHMM, timeToMinutes } from "@/lib/colombo-time";

const dayScheduleSchema = z
  .object({
    dayOfWeek: z.coerce.number().int().min(0).max(6),
    startTime: z.string().refine(isValidTimeHHMM, "Invalid start time (HH:MM)"),
    endTime: z.string().refine(isValidTimeHHMM, "Invalid end time (HH:MM)"),
    isWorking: z.boolean(),
  })
  .refine(
    (d) => !d.isWorking || timeToMinutes(d.startTime) < timeToMinutes(d.endTime),
    { message: "Start time must be earlier than end time." }
  );

const updateAvailabilitySchema = z.object({
  days: z.array(dayScheduleSchema).min(1).max(7),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const availability = await db.getStaffAvailability(id);
  return NextResponse.json({ availability });
}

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
  const parsed = updateAvailabilitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Invalid staff availability schedule.",
      },
      { status: 400 }
    );
  }

  try {
    const availability = await db.updateStaffAvailability(id, parsed.data.days);
    return NextResponse.json({ availability });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to update staff availability.",
      },
      { status: 400 }
    );
  }
}
