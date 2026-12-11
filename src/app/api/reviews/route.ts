import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const submitReviewSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your name.").max(100),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  serviceId: z.string().optional().nullable(),
  bookingRef: z.string().max(30).optional().default(""),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters about your visit.")
    .max(1000),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get("includeAll") === "true";
  if (includeAll) {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }
  const data = await db.getReviews({ includeAll });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`review:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many review submissions. Please wait a minute." },
      { status: 429 }
    );
  }
  const body = await request.json().catch(() => null);
  const parsed = submitReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review payload." },
      { status: 400 }
    );
  }

  const review = await db.submitReview(parsed.data);
  return NextResponse.json(
    {
      review,
      message:
        "Thank you. Your review has been submitted for verification by our studio owner.",
    },
    { status: 201 }
  );
}
