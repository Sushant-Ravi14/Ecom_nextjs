import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  try {
    await requireAdmin();
    const stats = await getAdminDashboardStats();
    return NextResponse.json(stats, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
