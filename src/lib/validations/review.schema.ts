import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce
    .number({ invalid_type_error: "Rating is required" })
    .int("Rating must be a whole number")
    .min(1, "Rating must be between 1 and 5")
    .max(5, "Rating must be between 1 and 5"),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1500, "Review comment cannot exceed 1500 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
