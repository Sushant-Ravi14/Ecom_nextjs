import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  reason: z.string().trim().max(500).optional(),
});

export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
