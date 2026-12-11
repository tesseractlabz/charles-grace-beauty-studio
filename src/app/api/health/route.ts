import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getColomboToday } from "@/lib/colombo-time";

export async function GET() {
  const integrations = db.getIntegrationStatus();
  return NextResponse.json({
    ok: true,
    studio: "Charles & Grace Beauty Studio",
    timezone: "Asia/Colombo",
    colomboDate: getColomboToday(),
    integrations,
  });
}
