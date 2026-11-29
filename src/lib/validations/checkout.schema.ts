import { z } from "zod";

export const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9]{10}$/, "Phone number must be a 10-digit mobile number"),
  addressLine: z
    .string()
    .trim()
    .min(5, "Address line must be at least 5 characters")
    .max(200, "Address line is too long"),
  city: z.string().trim().min(2, "City is required").max(60),
  state: z.string().trim().min(2, "State is required").max(60),
  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/, "Pincode must be a 6-digit postal code"),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
