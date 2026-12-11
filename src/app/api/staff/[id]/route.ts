import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const updateStaffSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  roleTitle: z.string().min(2).max(100).optional(),
  bio: z.string().max(500).optional(),
  specialty: z.string().max(120).optional(),
  avatarUrl: z.string().optional(),
  phone: z.string().max(30).optional(),
  isActive: z.boolean().optional(),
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
  const parsed = updateStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payload" },
      { status: 400 }
    );
  }
  const updated = await db.updateStaff(id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
  }
  return NextResponse.json({ staff: updated });
}
