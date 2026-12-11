import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const createOfferSchema = z.object({
  title: z.string().min(2).max(120),
  badgeLabel: z.string().max(40).optional(),
  description: z.string().min(5).max(800),
  imageUrl: z.string().optional(),
  originalPriceLkr: z.coerce.number().int().min(0),
  offerPriceLkr: z.coerce.number().int().min(0),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isActive: z.boolean().optional(),
  linkedServiceId: z.string().optional().nullable(),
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
  const offers = await db.getOffers({ activeOnly: !includeInactive });
  return NextResponse.json({ offers });
}

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const parsed = createOfferSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid offer payload" },
      { status: 400 }
    );
  }
  const offer = await db.createOffer(parsed.data);
  return NextResponse.json({ offer }, { status: 201 });
}
