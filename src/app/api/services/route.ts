import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const createServiceSchema = z.object({
  categoryId: z.string().min(1),
  title: z.string().min(2).max(120),
  description: z.string().min(5).max(1200),
  mainImage: z.string().min(1).default("/images/service-bridal.jpg"),
  additionalImages: z.array(z.string()).optional(),
  priceLkr: z.coerce.number().int().min(0).max(5_000_000),
  isPlaceholderPrice: z.boolean().optional(),
  durationMinutes: z.coerce.number().int().min(15).max(600),
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const featured = searchParams.get("featured") === "true";
  const includeUnavailable = searchParams.get("includeUnavailable") === "true";

  if (includeUnavailable) {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const [categories, services] = await Promise.all([
    db.getServiceCategories(),
    db.getServices({
      categorySlug: category,
      featuredOnly: featured,
      includeUnavailable,
    }),
  ]);
  return NextResponse.json({ categories, services });
}

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid service payload" },
      { status: 400 }
    );
  }

  const created = await db.createService(parsed.data);
  return NextResponse.json({ service: created }, { status: 201 });
}
