"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/checkout.schema";
import { orderStatusUpdateSchema } from "@/lib/validations/order.schema";
import {
  placeOrderFromDbCart,
  transitionOrderStatus,
  type SerializedOrder,
} from "@/lib/services/order.service";
import { actionFailure, type ActionResult } from "./action-result";

export async function placeOrderAction(
  input: ShippingAddressInput
): Promise<ActionResult> {
  let createdOrderId: string | null = null;

  try {
    const user = await requireUser();
    const parsed = shippingAddressSchema.parse(input);
    const order = await placeOrderFromDbCart(user.id, parsed);
    createdOrderId = order.id;
  } catch (error) {
    return actionFailure(error);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  redirect(`/orders/${createdOrderId}/success`);
}

export async function transitionOrderStatusAction(params: {
  orderId: string;
  status: string;
  reason?: string;
}): Promise<ActionResult<{ order: SerializedOrder }>> {
  try {
    const user = await requireUser();
    const parsed = orderStatusUpdateSchema.parse({
      status: params.status,
      reason: params.reason,
    });

    const updated = await transitionOrderStatus({
      orderId: params.orderId,
      nextStatus: parsed.status,
      actorId: user.id,
      actorRole: user.role,
      reason: parsed.reason,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${params.orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${params.orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order status updated to ${updated.status}.`,
      data: { order: updated },
    };
  } catch (error) {
    return actionFailure(error);
  }
}
