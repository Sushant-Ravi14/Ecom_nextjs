import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review } from "@/models/Review";
import type { ReviewInput } from "@/lib/validations/review.schema";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/lib/errors";

export interface SerializedReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userImage?: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function recomputeProductRating(productId: string): Promise<{
  rating: number;
  numReviews: number;
}> {
  const oid = new mongoose.Types.ObjectId(productId);
  const stats = await Review.aggregate<{ avgRating: number; count: number }>([
    { $match: { product: oid } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const rating = stats[0] ? Number(stats[0].avgRating.toFixed(1)) : 0;
  const numReviews = stats[0] ? stats[0].count : 0;

  await Product.findByIdAndUpdate(productId, {
    $set: { rating, numReviews },
  });

  return { rating, numReviews };
}

export async function getProductReviews(
  productId: string
): Promise<SerializedReview[]> {
  if (!mongoose.isValidObjectId(productId)) {
    return [];
  }

  await connectToDatabase();
  const pid = new mongoose.Types.ObjectId(productId);

  const [reviews, deliveredBuyers] = await Promise.all([
    Review.find({ product: pid })
      .populate("user", "name image")
      .sort({ createdAt: -1 })
      .lean(),
    Order.distinct("user", {
      status: "DELIVERED",
      "items.product": pid,
    }),
  ]);

  const verifiedSet = new Set(deliveredBuyers.map((id) => id.toString()));

  return reviews.map((rev) => {
    const userObj =
      rev.user && typeof rev.user === "object" && "name" in rev.user
        ? (rev.user as unknown as {
            _id: mongoose.Types.ObjectId;
            name: string;
            image?: string;
          })
        : null;
    const uid = userObj ? userObj._id.toString() : String(rev.user);

    return {
      id: rev._id.toString(),
      productId: rev.product.toString(),
      userId: uid,
      userName: userObj?.name || "Customer",
      userImage: userObj?.image,
      rating: rev.rating,
      comment: rev.comment,
      verifiedPurchase: verifiedSet.has(uid),
      createdAt: new Date(rev.createdAt).toISOString(),
      updatedAt: new Date(rev.updatedAt).toISOString(),
    };
  });
}

export async function getUserReviewEligibility(
  userId: string | null | undefined,
  productId: string
): Promise<{
  canReview: boolean;
  hasDeliveredOrder: boolean;
  existingReviewId: string | null;
}> {
  if (!userId || !mongoose.isValidObjectId(productId)) {
    return {
      canReview: false,
      hasDeliveredOrder: false,
      existingReviewId: null,
    };
  }

  await connectToDatabase();
  const pid = new mongoose.Types.ObjectId(productId);
  const uid = new mongoose.Types.ObjectId(userId);

  const [deliveredOrder, existingReview] = await Promise.all([
    Order.exists({
      user: uid,
      status: "DELIVERED",
      "items.product": pid,
    }),
    Review.findOne({ product: pid, user: uid }).select("_id").lean(),
  ]);

  const hasDeliveredOrder = Boolean(deliveredOrder);
  return {
    canReview: hasDeliveredOrder && !existingReview,
    hasDeliveredOrder,
    existingReviewId: existingReview ? existingReview._id.toString() : null,
  };
}

export async function createReview(
  userId: string,
  productId: string,
  input: ReviewInput
): Promise<SerializedReview> {
  if (!mongoose.isValidObjectId(productId)) {
    throw new ValidationError("Invalid product ID");
  }

  await connectToDatabase();

  const product = await Product.findOne({ _id: productId, isActive: true }).lean();
  if (!product) {
    throw new NotFoundError("Product not found");
  }

  const deliveredOrder = await Order.exists({
    user: new mongoose.Types.ObjectId(userId),
    status: "DELIVERED",
    "items.product": new mongoose.Types.ObjectId(productId),
  });

  if (!deliveredOrder) {
    throw new ForbiddenError(
      "You can only review products from a delivered order."
    );
  }

  const existing = await Review.findOne({ product: productId, user: userId }).lean();
  if (existing) {
    throw new ConflictError("You have already reviewed this product.");
  }

  const created = await Review.create({
    product: productId,
    user: userId,
    rating: input.rating,
    comment: input.comment,
  });

  await recomputeProductRating(productId);

  const populated = await Review.findById(created._id)
    .populate("user", "name image")
    .lean();

  const userObj = populated?.user as unknown as {
    _id: mongoose.Types.ObjectId;
    name: string;
    image?: string;
  };

  return {
    id: created._id.toString(),
    productId,
    userId,
    userName: userObj?.name || "Customer",
    userImage: userObj?.image,
    rating: created.rating,
    comment: created.comment,
    verifiedPurchase: true,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  };
}

export async function updateOwnReview(
  userId: string,
  reviewId: string,
  input: ReviewInput
): Promise<{ productId: string }> {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new ValidationError("Invalid review ID");
  }

  await connectToDatabase();
  const review = await Review.findById(reviewId);
  if (!review) {
    throw new NotFoundError("Review not found");
  }

  if (review.user.toString() !== userId) {
    throw new ForbiddenError("You can only edit your own reviews.");
  }

  review.rating = input.rating;
  review.comment = input.comment;
  await review.save();

  const productId = review.product.toString();
  await recomputeProductRating(productId);
  return { productId };
}

export async function deleteOwnReview(
  userId: string,
  reviewId: string
): Promise<{ productId: string }> {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new ValidationError("Invalid review ID");
  }

  await connectToDatabase();
  const review = await Review.findById(reviewId);
  if (!review) {
    throw new NotFoundError("Review not found");
  }

  if (review.user.toString() !== userId) {
    throw new ForbiddenError("You can only delete your own reviews.");
  }

  const productId = review.product.toString();
  await Review.deleteOne({ _id: review._id });
  await recomputeProductRating(productId);
  return { productId };
}
