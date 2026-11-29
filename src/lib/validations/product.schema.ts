import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Product name must be at least 3 characters")
    .max(120, "Product name cannot exceed 120 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description cannot exceed 2000 characters"),
  price: z.coerce
    .number({ invalid_type_error: "Price must be a valid number" })
    .min(1, "Price must be at least ₹1")
    .max(10000000, "Price is too large"),
  stock: z.coerce
    .number({ invalid_type_error: "Stock must be a valid integer" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required").max(60),
  subCategory: z.string().trim().min(2, "Subcategory is required").max(60),
  brand: z.string().trim().min(2, "Brand is required").max(60),
  images: z
    .array(z.string().trim().min(1, "Image URL cannot be empty"))
    .min(1, "At least one product image URL is required"),
  variants: z
    .array(z.string().trim().min(1, "Variant cannot be empty"))
    .min(1, "At least one variant is required"),
  isActive: z.boolean().default(true),
});

export const productPatchSchema = productSchema.partial().refine(
  (obj) => Object.keys(obj).length > 0,
  { message: "At least one field must be provided for update" }
);

export type ProductInput = z.infer<typeof productSchema>;
export type ProductPatchInput = z.infer<typeof productPatchSchema>;
