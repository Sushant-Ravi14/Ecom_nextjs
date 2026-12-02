import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { NotFoundError } from "@/lib/errors";
import {
  getOrderByIdForViewer,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { orderStatusUpdateSchema } from "@/lib/validations/order.schema";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const order = await getOrderByIdForViewer(id, user.id, user.role);
    if (!order) {
      throw new NotFoundError("Order not found");
    }
    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const raw = await parseJsonBody(request);
    const parsed = orderStatusUpdateSchema.parse(raw);

    const updated = await transitionOrderStatus({
      orderId: id,
      nextStatus: parsed.status,
      actorId: user.id,
      actorRole: user.role,
      reason: parsed.reason,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);
    revalidatePath("/products");

    return NextResponse.json({ order: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
