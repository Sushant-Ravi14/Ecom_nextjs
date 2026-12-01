import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Review } from "@/models/Review";
import { User, type UserRole } from "@/models/User";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { recomputeProductRating } from "./review.service";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  orderCount: number;
  createdAt: string;
}

export interface AdminReviewRow {
  id: string;
  productId: string;
  productName: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export async function getAdminUsersList(params: {
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  users: AdminUserRow[];
  total: number;
  page: number;
  totalPages: number;
}> {
  await connectToDatabase();

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 15));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (params.search && params.search.trim()) {
    const regex = new RegExp(
      params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const [userDocs, total] = await Promise.all([
    User.find(filter)
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const userIds = userDocs.map((u) => u._id);
  const orderCounts = await Order.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
    { $match: { user: { $in: userIds } } },
    { $group: { _id: "$user", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(orderCounts.map((o) => [o._id.toString(), o.count]));

  return {
    users: userDocs.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      orderCount: countMap.get(u._id.toString()) ?? 0,
      createdAt: new Date(u.createdAt).toISOString(),
    })),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAdminReviewsList(params: {
  page?: number;
  limit?: number;
}): Promise<{
  reviews: AdminReviewRow[];
  total: number;
  page: number;
  totalPages: number;
}> {
  await connectToDatabase();

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 15));
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    Review.find({})
      .populate("user", "name email")
      .populate("product", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments({}),
  ]);

  return {
    reviews: docs.map((rev) => {
      const userObj = rev.user as unknown as {
        name?: string;
        email?: string;
      } | null;
      const prodObj = rev.product as unknown as {
        _id?: mongoose.Types.ObjectId;
        name?: string;
      } | null;

      return {
        id: rev._id.toString(),
        productId: prodObj?._id?.toString() ?? String(rev.product),
        productName: prodObj?.name ?? "Deleted Product",
        userName: userObj?.name ?? "Customer",
        userEmail: userObj?.email ?? "",
        rating: rev.rating,
        comment: rev.comment,
        createdAt: new Date(rev.createdAt).toISOString(),
      };
    }),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function adminDeleteReview(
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

  const productId = review.product.toString();
  await Review.deleteOne({ _id: review._id });
  await recomputeProductRating(productId);
  return { productId };
}
