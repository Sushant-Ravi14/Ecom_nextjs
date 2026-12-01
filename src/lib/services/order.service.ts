import crypto from "crypto";
import mongoose, { type FilterQuery } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order, type IOrder, type IOrderItemSnapshot } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User, type UserRole } from "@/models/User";
import { calculateShippingFee } from "@/lib/shipping";
import {
  STOCK_RESTORE_STATUSES,
  validateTransition,
  type OrderStatus,
} from "@/lib/order-status";
import type { ShippingAddressInput } from "@/lib/validations/checkout.schema";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/lib/errors";

export interface SerializedOrderItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
}

export interface SerializedStatusHistory {
  status: OrderStatus;
  changedBy: string;
  role: UserRole;
  note: string;
  changedAt: string;
}

export interface SerializedOrder {
  id: string;
  orderNumber: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  items: SerializedOrderItem[];
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
  };
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: SerializedStatusHistory[];
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export function serializeOrder(
  doc: Pick<
    IOrder,
    | "_id"
    | "orderNumber"
    | "items"
    | "shippingAddress"
    | "subtotal"
    | "shippingFee"
    | "total"
    | "paymentMethod"
    | "status"
    | "statusHistory"
    | "deliveredAt"
    | "createdAt"
    | "updatedAt"
  > & {
    user:
      | mongoose.Types.ObjectId
      | { _id: mongoose.Types.ObjectId; name?: string; email?: string };
  }
): SerializedOrder {
  const populatedUser =
    doc.user && typeof doc.user === "object" && "email" in doc.user
      ? doc.user
      : null;

  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    userId: populatedUser ? populatedUser._id.toString() : doc.user.toString(),
    customerName: populatedUser?.name,
    customerEmail: populatedUser?.email,
    items: doc.items.map((item) => ({
      productId: item.product.toString(),
      name: item.name,
      price: item.price,
      image: item.image,
      variant: item.variant,
      quantity: item.quantity,
    })),
    shippingAddress: {
      fullName: doc.shippingAddress.fullName,
      phone: doc.shippingAddress.phone,
      addressLine: doc.shippingAddress.addressLine,
      city: doc.shippingAddress.city,
      state: doc.shippingAddress.state,
      pincode: doc.shippingAddress.pincode,
    },
    subtotal: doc.subtotal,
    shippingFee: doc.shippingFee,
    total: doc.total,
    paymentMethod: doc.paymentMethod,
    status: doc.status,
    statusHistory: (doc.statusHistory ?? []).map((entry) => ({
      status: entry.status,
      changedBy: entry.changedBy.toString(),
      role: entry.role,
      note: entry.note,
      changedAt: new Date(entry.changedAt).toISOString(),
    })),
    deliveredAt: doc.deliveredAt
      ? new Date(doc.deliveredAt).toISOString()
      : undefined,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ORD-${dateStr}-${rand}`;
}

/**
 * Places an order exclusively from the user's persisted DB cart.
 * Never trusts client-submitted prices, totals, or items.
 */
export async function placeOrderFromDbCart(
  userId: string,
  shippingAddress: ShippingAddressInput
): Promise<SerializedOrder> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new ValidationError("Your cart is empty. Add items before checking out.");
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  // Aggregate total requested qty per product (in case multiple variants of same product are in cart)
  const totalQtyByProduct = new Map<string, number>();
  for (const item of cart.items) {
    const pid = item.product.toString();
    totalQtyByProduct.set(pid, (totalQtyByProduct.get(pid) ?? 0) + item.quantity);
  }

  const snapshotItems: IOrderItemSnapshot[] = [];
  let subtotal = 0;

  for (const cartItem of cart.items) {
    const pid = cartItem.product.toString();
    const product = productMap.get(pid);

    if (!product || !product.isActive) {
      throw new ConflictError(
        "One or more products in your cart are no longer available. Please review your cart."
      );
    }

    const totalRequested = totalQtyByProduct.get(pid) ?? cartItem.quantity;
    if (product.stock < totalRequested || product.stock <= 0) {
      throw new ConflictError(
        `Insufficient stock for "${product.name}". Only ${product.stock} left in stock.`
      );
    }

    snapshotItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/products/headphones.jpg",
      variant: cartItem.variant || product.variants[0] || "Standard",
      quantity: cartItem.quantity,
    });

    subtotal += product.price * cartItem.quantity;
  }

  // Atomically decrement stock per product, rolling back if any concurrent update fails
  const decremented: { productId: string; quantity: number }[] = [];
  try {
    for (const [pid, qty] of totalQtyByProduct.entries()) {
      const updated = await Product.findOneAndUpdate(
        { _id: pid, isActive: true, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!updated) {
        const prod = productMap.get(pid);
        throw new ConflictError(
          `Insufficient stock for "${prod?.name ?? "product"}". Please refresh your cart.`
        );
      }
      decremented.push({ productId: pid, quantity: qty });
    }
  } catch (err) {
    // Roll back any already-decremented products
    await Promise.all(
      decremented.map((d) =>
        Product.updateOne({ _id: d.productId }, { $inc: { stock: d.quantity } })
      )
    );
    throw err;
  }

  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  try {
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: new mongoose.Types.ObjectId(userId),
      items: snapshotItems,
      shippingAddress,
      subtotal,
      shippingFee,
      total,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: new mongoose.Types.ObjectId(userId),
          role: "USER",
          note: "Order placed (Cash on Delivery)",
          changedAt: new Date(),
        },
      ],
    });

    await Cart.updateOne({ user: userId }, { $set: { items: [] } });
    return serializeOrder(order);
  } catch (err) {
    // Roll back stock if Order creation fails
    await Promise.all(
      decremented.map((d) =>
        Product.updateOne({ _id: d.productId }, { $inc: { stock: d.quantity } })
      )
    );
    throw err;
  }
}

export async function getUserOrders(
  userId: string,
  filterBucket?: string
): Promise<SerializedOrder[]> {
  await connectToDatabase();

  const filter: FilterQuery<IOrder> = { user: userId };
  switch (filterBucket) {
    case "active":
      filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
      break;
    case "delivered":
      filter.status = "DELIVERED";
      break;
    case "cancelled":
      filter.status = { $in: ["CANCELLED", "REJECTED"] };
      break;
    case "returns":
      filter.status = {
        $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
      };
      break;
    default:
      break;
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return orders.map((o) => serializeOrder(o));
}

export async function getAllOrdersAdmin(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  orders: SerializedOrder[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  await connectToDatabase();

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 15));
  const skip = (page - 1) * limit;

  const filter: FilterQuery<IOrder> = {};
  if (params.status && params.status !== "ALL") {
    filter.status = params.status;
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim();
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await User.find({
      $or: [{ email: regex }, { name: regex }],
    })
      .select("_id")
      .lean();
    const userIds = matchingUsers.map((u) => u._id);

    filter.$or = [{ orderNumber: regex }, { user: { $in: userIds } }];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: orders.map((o) => serializeOrder(o as unknown as IOrder)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOrderByIdForViewer(
  orderId: string,
  viewerId: string,
  viewerRole: UserRole
): Promise<SerializedOrder | null> {
  if (!mongoose.isValidObjectId(orderId)) {
    return null;
  }
  await connectToDatabase();

  const order = await Order.findById(orderId)
    .populate("user", "name email")
    .lean();

  if (!order) {
    return null;
  }

  const ownerId =
    order.user && typeof order.user === "object" && "_id" in order.user
      ? order.user._id.toString()
      : String(order.user);

  if (viewerRole !== "ADMIN" && ownerId !== viewerId) {
    return null;
  }

  return serializeOrder(order as unknown as IOrder);
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  reason?: string;
}): Promise<SerializedOrder> {
  const { orderId, nextStatus, actorId, actorRole, reason } = params;

  if (!mongoose.isValidObjectId(orderId)) {
    throw new NotFoundError("Order not found");
  }

  await connectToDatabase();

  const existing = await Order.findById(orderId).lean();
  if (!existing) {
    throw new NotFoundError("Order not found");
  }

  if (actorRole !== "ADMIN" && existing.user.toString() !== actorId) {
    throw new NotFoundError("Order not found");
  }

  const validation = validateTransition({
    from: existing.status,
    to: nextStatus,
    role: actorRole,
    reason,
    deliveredAt: existing.deliveredAt,
  });

  if (!validation.ok) {
    if (validation.code === "FORBIDDEN") {
      throw new ForbiddenError(validation.error);
    }
    if (validation.code === "BAD_REQUEST") {
      throw new ValidationError(validation.error);
    }
    throw new ConflictError(validation.error);
  }

  const now = new Date();
  const setFields: Record<string, unknown> = { status: nextStatus };
  if (nextStatus === "DELIVERED") {
    setFields.deliveredAt = now;
  }

  const noteText =
    reason?.trim() ||
    (nextStatus === "CONFIRMED"
      ? "Order confirmed by admin"
      : nextStatus === "SHIPPED"
        ? "Order dispatched for delivery"
        : nextStatus === "DELIVERED"
          ? "Order delivered"
          : nextStatus === "RETURNED"
            ? "Return approved and completed"
            : `Status updated to ${nextStatus}`);

  // Conditional update prevents concurrent race conditions
  const updated = await Order.findOneAndUpdate(
    { _id: existing._id, status: existing.status },
    {
      $set: setFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: noteText,
          changedAt: now,
        },
      },
    },
    { new: true }
  )
    .populate("user", "name email")
    .lean();

  if (!updated) {
    throw new ConflictError(
      "Order status was modified concurrently. Please refresh and try again."
    );
  }

  // Restore stock for cancelled, rejected, or returned orders
  if (STOCK_RESTORE_STATUSES.includes(nextStatus)) {
    await Promise.all(
      updated.items.map((item) =>
        Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } }
        )
      )
    );
  }

  // Ledger entries strictly on DELIVERED (+total) and RETURNED (-total)
  if (nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "SALE",
      amount: updated.total,
    });
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "REFUND",
      amount: -updated.total,
    });
  }

  return serializeOrder(updated as unknown as IOrder);
}
