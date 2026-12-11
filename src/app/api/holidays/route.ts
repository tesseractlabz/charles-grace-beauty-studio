import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const holidaySchema = z.object({
  holidayDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  title: z.string().min(2).max(100),
  reason: z.string().max(300).optional(),
});

export async function GET() {
  const holidays = await db.getHolidays();
  return NextResponse.json({ holidays });
}

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const parsed = holidaySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid holiday payload" },
      { status: 400 }
    );
  }
  try {
    const holiday = await db.createHoliday(parsed.data);
    return NextResponse.json({ holiday }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "A holiday is already configured for that date." },
      { status: 409 }
    );
  }
}
