import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const updateServiceSchema = z.object({
  categoryId: z.string().min(1).optional(),
  title: z.string().min(2).max(120).optional(),
  description: z.string().min(5).max(1200).optional(),
  mainImage: z.string().min(1).optional(),
  additionalImages: z.array(z.string()).optional(),
  priceLkr: z.coerce.number().int().min(0).max(5_000_000).optional(),
  isPlaceholderPrice: z.boolean().optional(),
  durationMinutes: z.coerce.number().int().min(15).max(600).optional(),
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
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
  const parsed = updateServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload" },
      { status: 400 }
    );
  }

  const updated = await db.updateService(id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }
  return NextResponse.json({ service: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const result = await db.deleteService(id);
  return NextResponse.json(result);
}
