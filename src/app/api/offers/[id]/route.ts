import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const updateOfferSchema = z.object({
  title: z.string().min(2).max(120).optional(),
  badgeLabel: z.string().max(40).optional(),
  description: z.string().min(5).max(800).optional(),
  imageUrl: z.string().optional(),
  originalPriceLkr: z.coerce.number().int().min(0).optional(),
  offerPriceLkr: z.coerce.number().int().min(0).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  isActive: z.boolean().optional(),
  linkedServiceId: z.string().nullable().optional(),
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
  const parsed = updateOfferSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid offer update" },
      { status: 400 }
    );
  }
  const offer = await db.updateOffer(id, parsed.data);
  if (!offer) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }
  return NextResponse.json({ offer });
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
  await db.deleteOffer(id);
  return NextResponse.json({ deleted: true });
}
