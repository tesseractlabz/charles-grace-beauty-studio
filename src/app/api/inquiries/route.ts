import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const inquirySchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your name.").max(100),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(30),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Please share a short message about your inquiry.")
    .max(1500),
});

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inquiries = await db.getInquiries();
  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`inquiry:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a moment." },
      { status: 429 }
    );
  }
  const body = await request.json().catch(() => null);
  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid inquiry data." },
      { status: 400 }
    );
  }
  const inquiry = await db.createInquiry(parsed.data);
  return NextResponse.json({ inquiry }, { status: 201 });
}
