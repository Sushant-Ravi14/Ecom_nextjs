"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireUser } from "@/lib/auth-helpers";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review.schema";
import {
  createReview,
  deleteOwnReview,
  updateOwnReview,
} from "@/lib/services/review.service";
import { adminDeleteReview } from "@/lib/services/admin.service";
import { actionFailure, type ActionResult } from "./action-result";

export async function createReviewAction(
  productId: string,
  input: ReviewInput
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = reviewSchema.parse(input);
    await createReview(user.id, productId, parsed);

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/");

    return {
      success: true,
      message: "Thank you! Your review has been published.",
    };
  } catch (error) {
    return actionFailure(error);
  }
}

export async function updateReviewAction(
  reviewId: string,
  input: ReviewInput
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = reviewSchema.parse(input);
    const { productId } = await updateOwnReview(user.id, reviewId, parsed);

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/");

    return {
      success: true,
      message: "Your review has been updated.",
    };
  } catch (error) {
    return actionFailure(error);
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const { productId } = await deleteOwnReview(user.id, reviewId);

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/");

    return {
      success: true,
      message: "Your review has been deleted.",
    };
  } catch (error) {
    return actionFailure(error);
  }
}

export async function adminDeleteReviewAction(
  reviewId: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const { productId } = await adminDeleteReview(reviewId);

    revalidatePath("/admin/reviews");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/");

    return {
      success: true,
      message: "Review deleted and product rating recalculated.",
    };
  } catch (error) {
    return actionFailure(error);
  }
}
