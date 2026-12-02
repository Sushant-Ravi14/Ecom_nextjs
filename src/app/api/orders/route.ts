import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";
import {
  getAllOrdersAdmin,
  getUserOrders,
} from "@/lib/services/order.service";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);

    if (user.role === "ADMIN") {
      const result = await getAllOrdersAdmin({
        status: searchParams.get("status") ?? "ALL",
        search: searchParams.get("search") ?? undefined,
        page: Number(searchParams.get("page")) || 1,
        limit: Number(searchParams.get("limit")) || 20,
      });
      return NextResponse.json(result, { status: 200 });
    }

    const orders = await getUserOrders(
      user.id,
      searchParams.get("filter") ?? undefined
    );
    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
