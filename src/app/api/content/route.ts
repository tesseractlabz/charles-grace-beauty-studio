import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const valueItemSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(400),
});

const updateContentSchema = z.object({
  heroHeading: z.string().min(2).max(160).optional(),
  heroSubheading: z.string().min(2).max(400).optional(),
  heroImageUrl: z.string().min(1).optional(),
  heroPrimaryCta: z.string().min(2).max(60).optional(),
  heroSecondaryCta: z.string().min(2).max(60).optional(),
  promoBannerText: z.string().max(240).optional(),
  promoBannerActive: z.boolean().optional(),
  introHeading: z.string().min(2).max(160).optional(),
  introBody: z.string().min(2).max(600).optional(),
  aboutHeading: z.string().min(2).max(160).optional(),
  aboutBody: z.string().min(2).max(800).optional(),
  aboutStory: z.string().min(2).max(2000).optional(),
  aboutMission: z.string().min(2).max(1000).optional(),
  aboutVision: z.string().min(2).max(1000).optional(),
  aboutValues: z.array(valueItemSchema).optional(),
  aboutImageUrl: z.string().min(1).optional(),
  whyChooseItems: z.array(valueItemSchema).optional(),
  bridalShowcaseHeading: z.string().min(2).max(160).optional(),
  bridalShowcaseBody: z.string().min(2).max(600).optional(),
});

export async function GET() {
  const content = await db.getHomepageContent();
  return NextResponse.json({ content });
}

export async function PATCH(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const parsed = updateContentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid content payload" },
      { status: 400 }
    );
  }
  const content = await db.updateHomepageContent(parsed.data);
  return NextResponse.json({ content });
}
