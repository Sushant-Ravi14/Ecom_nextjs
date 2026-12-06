"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, Pencil, Star, Trash2 } from "lucide-react";
import {
  reviewSchema,
  type ReviewInput,
} from "@/lib/validations/review.schema";
import {
  createReviewAction,
  deleteReviewAction,
  updateReviewAction,
} from "@/lib/actions/review.actions";
import type { SerializedReview } from "@/lib/services/review.service";
import { formatDateTime } from "@/lib/format";

interface ReviewSectionClientProps {
  productId: string;
  reviews: SerializedReview[];
  currentUserId: string | null;
  canReview: boolean;
  hasDeliveredOrder: boolean;
}

export function ReviewSectionClient({
  productId,
  reviews,
  currentUserId,
  canReview,
  hasDeliveredOrder,
}: ReviewSectionClientProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverSuccess, setServerSuccess] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const createForm = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, comment: "" },
  });

  const editForm = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, comment: "" },
  });

  async function onCreateSubmit(values: ReviewInput) {
    setServerError(null);
    setServerSuccess(null);
    const res = await createReviewAction(productId, values);
    if (!res.success) {
      setServerError(res.message);
      if (res.fieldErrors) {
        for (const [k, msgs] of Object.entries(res.fieldErrors)) {
          if (k === "rating" || k === "comment") {
            createForm.setError(k, { message: msgs[0] });
          }
        }
      }
      return;
    }
    setServerSuccess(res.message);
    createForm.reset({ rating: 5, comment: "" });
    router.refresh();
  }

  function startEdit(review: SerializedReview) {
    setServerError(null);
    setServerSuccess(null);
    setEditingId(review.id);
    editForm.reset({ rating: review.rating, comment: review.comment });
  }

  async function onEditSubmit(values: ReviewInput) {
    if (!editingId) return;
    setServerError(null);
    setServerSuccess(null);
    const res = await updateReviewAction(editingId, values);
    if (!res.success) {
      setServerError(res.message);
      return;
    }
    setServerSuccess(res.message);
    setEditingId(null);
    router.refresh();
  }

  async function handleDelete(reviewId: string) {
    setServerError(null);
    setServerSuccess(null);
    setDeletingId(reviewId);
    const res = await deleteReviewAction(reviewId);
    setDeletingId(null);
    if (!res.success) {
      setServerError(res.message);
      return;
    }
    setServerSuccess(res.message);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}
      {serverSuccess && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {serverSuccess}
        </div>
      )}

      {canReview ? (
        <form
          onSubmit={createForm.handleSubmit(onCreateSubmit)}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <h3 className="text-base font-semibold text-slate-900">
            Write a Verified Review
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            You have a delivered order containing this product.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="review-rating"
                className="block text-sm font-medium text-slate-700"
              >
                Rating (1 to 5)
              </label>
              <select
                id="review-rating"
                {...createForm.register("rating")}
                aria-describedby={
                  createForm.formState.errors.rating
                    ? "review-rating-error"
                    : undefined
                }
                className="mt-1 w-full max-w-44 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                <option value={5}>5 — Excellent</option>
                <option value={4}>4 — Good</option>
                <option value={3}>3 — Average</option>
                <option value={2}>2 — Fair</option>
                <option value={1}>1 — Poor</option>
              </select>
              {createForm.formState.errors.rating && (
                <p
                  id="review-rating-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-600"
                >
                  {createForm.formState.errors.rating.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="block text-sm font-medium text-slate-700"
              >
                Your Review
              </label>
              <textarea
                id="review-comment"
                rows={3}
                placeholder="Share your experience with quality, fit, or performance..."
                {...createForm.register("comment")}
                aria-describedby={
                  createForm.formState.errors.comment
                    ? "review-comment-error"
                    : undefined
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              {createForm.formState.errors.comment && (
                <p
                  id="review-comment-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-600"
                >
                  {createForm.formState.errors.comment.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={createForm.formState.isSubmitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {createForm.formState.isSubmitting
                ? "Publishing..."
                : "Submit Review"}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          {!currentUserId
            ? "Sign in to review products you have purchased and received."
            : hasDeliveredOrder
              ? "You have already reviewed this product. You can edit or delete your review below."
              : "Only customers with a delivered order containing this product can submit a review."}
        </div>
      )}

      {reviews.length === 0 ? (
        <p className="text-sm text-slate-500">
          No customer reviews yet. Be the first verified buyer to review!
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => {
            const isOwner = currentUserId === rev.userId;
            const isEditing = editingId === rev.id;

            return (
              <div
                key={rev.id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {rev.userName}
                      </span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {formatDateTime(rev.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx < rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200"
                          }`}
                        />
                      ))}
                    </div>

                    {isOwner && !isEditing && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(rev)}
                          aria-label="Edit review"
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(rev.id)}
                          disabled={deletingId === rev.id}
                          aria-label="Delete review"
                          className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <form
                    onSubmit={editForm.handleSubmit(onEditSubmit)}
                    className="mt-4 space-y-3 border-t border-slate-100 pt-4"
                  >
                    <div>
                      <label
                        htmlFor={`edit-rating-${rev.id}`}
                        className="block text-xs font-medium text-slate-700"
                      >
                        Rating
                      </label>
                      <select
                        id={`edit-rating-${rev.id}`}
                        {...editForm.register("rating")}
                        className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      >
                        <option value={5}>5 — Excellent</option>
                        <option value={4}>4 — Good</option>
                        <option value={3}>3 — Average</option>
                        <option value={2}>2 — Fair</option>
                        <option value={1}>1 — Poor</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor={`edit-comment-${rev.id}`}
                        className="block text-xs font-medium text-slate-700"
                      >
                        Comment
                      </label>
                      <textarea
                        id={`edit-comment-${rev.id}`}
                        rows={3}
                        {...editForm.register("comment")}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      {editForm.formState.errors.comment && (
                        <p role="alert" className="mt-1 text-xs text-rose-600">
                          {editForm.formState.errors.comment.message}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={editForm.formState.isSubmitting}
                        className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {rev.comment}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
