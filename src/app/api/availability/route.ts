import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || "";
  const serviceId = searchParams.get("serviceId") || "";
  const staffId = searchParams.get("staffId") || "any";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !serviceId) {
    return NextResponse.json(
      { error: "Valid date (YYYY-MM-DD) and serviceId are required." },
      { status: 400 }
    );
  }

  const result = await db.getAvailableSlots({ date, serviceId, staffId });
  return NextResponse.json({
    date,
    timezone: "Asia/Colombo",
    ...result,
  });
}
