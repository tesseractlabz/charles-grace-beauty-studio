import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const updateGallerySchema = z.object({
  categoryId: z.string().min(1).optional(),
  title: z.string().min(2).max(120).optional(),
  caption: z.string().max(400).optional(),
  mediaUrl: z.string().min(1).optional(),
  thumbnailUrl: z.string().optional(),
  isBeforeAfter: z.boolean().optional(),
  beforeImageUrl: z.string().optional(),
  afterImageUrl: z.string().optional(),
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
  const parsed = updateGallerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid gallery update" },
      { status: 400 }
    );
  }
  const item = await db.updateGalleryItem(id, parsed.data);
  if (!item) {
    return NextResponse.json({ error: "Gallery item not found" }, { status: 404 });
  }
  return NextResponse.json({ item });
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
  await db.deleteGalleryItem(id);
  return NextResponse.json({ deleted: true });
}
