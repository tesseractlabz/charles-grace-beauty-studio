import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const createStaffSchema = z.object({
  name: z.string().min(2).max(100),
  roleTitle: z.string().min(2).max(100),
  bio: z.string().max(500).optional(),
  specialty: z.string().max(120).optional(),
  avatarUrl: z.string().optional(),
  phone: z.string().max(30).optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get("includeInactive") === "true";
  if (includeInactive) {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }
  const staff = await db.getStaff(!includeInactive);
  return NextResponse.json({ staff });
}

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const parsed = createStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid staff payload" },
      { status: 400 }
    );
  }
  const member = await db.createStaff(parsed.data);
  return NextResponse.json({ staff: member }, { status: 201 });
}
