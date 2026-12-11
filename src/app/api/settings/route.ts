import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const updateSettingsSchema = z.object({
  studioName: z.string().min(2).max(120).optional(),
  address: z.string().min(4).max(240).optional(),
  cityCountry: z.string().min(2).max(80).optional(),
  phone: z.string().min(5).max(30).optional(),
  whatsappNumber: z.string().min(5).max(30).optional(),
  email: z.string().email().optional(),
  businessHours: z
    .array(z.object({ day: z.string().min(1), hours: z.string().min(1) }))
    .optional(),
  bookingAutoConfirm: z.boolean().optional(),
  slotIntervalMinutes: z.coerce.number().int().min(15).max(120).optional(),
  instagramUrl: z.string().max(240).optional(),
  facebookUrl: z.string().max(240).optional(),
  tiktokUrl: z.string().max(240).optional(),
  youtubeUrl: z.string().max(240).optional(),
  googleMapsEmbedUrl: z.string().max(500).optional(),
});

export async function GET() {
  const settings = await db.getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const parsed = updateSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings payload" },
      { status: 400 }
    );
  }
  const settings = await db.updateSiteSettings(parsed.data);
  return NextResponse.json({ settings });
}
