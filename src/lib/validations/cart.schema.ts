import { z } from "zod";

export const cartSyncItemSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  variant: z.string().trim().min(1).default("Standard"),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const cartPutSchema = z.object({
  mode: z.enum(["merge", "replace"]).default("replace"),
  items: z.array(cartSyncItemSchema),
});

export type CartSyncItemInput = z.infer<typeof cartSyncItemSchema>;
export type CartPutInput = z.infer<typeof cartPutSchema>;
