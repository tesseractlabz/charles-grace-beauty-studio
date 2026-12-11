import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [overview, notifications, integrations] = await Promise.all([
    db.getDashboardOverview(),
    db.getNotifications(),
    Promise.resolve(db.getIntegrationStatus()),
  ]);
  return NextResponse.json({ overview, notifications, integrations });
}
