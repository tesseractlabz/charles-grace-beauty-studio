import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const createGallerySchema = z.object({
  categoryId: z.string().min(1),
  title: z.string().min(2).max(120),
  caption: z.string().max(400).optional().default(""),
  mediaType: z.enum(["image", "video"]).default("image"),
  mediaUrl: z.string().min(1),
  thumbnailUrl: z.string().optional().default(""),
  isBeforeAfter: z.boolean().optional().default(false),
  beforeImageUrl: z.string().optional().default(""),
  afterImageUrl: z.string().optional().default(""),
  isFeatured: z.boolean().optional().default(false),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const featured = searchParams.get("featured") === "true";

  const [categories, items] = await Promise.all([
    db.getGalleryCategories(),
    db.getGallery({ categorySlug: category, featuredOnly: featured }),
  ]);
  return NextResponse.json({ categories, items });
}

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (body && typeof body === "object" && "newCategoryName" in body) {
    const name = String(
      (body as { newCategoryName?: unknown }).newCategoryName || ""
    ).trim();
    if (name.length < 2) {
      return NextResponse.json(
        { error: "Category name must be at least 2 characters." },
        { status: 400 }
      );
    }
    const category = await db.createGalleryCategory(name);
    return NextResponse.json({ category }, { status: 201 });
  }

  const parsed = createGallerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid gallery item." },
      { status: 400 }
    );
  }
  const item = await db.createGalleryItem(parsed.data);
  return NextResponse.json({ item }, { status: 201 });
}
