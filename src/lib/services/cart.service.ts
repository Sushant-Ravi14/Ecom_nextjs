import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartSyncItemInput } from "@/lib/validations/cart.schema";

export interface HydratedCartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

function makeKey(productId: string, variant: string): string {
  return `${productId}::${variant.trim() || "Standard"}`;
}

async function hydrateItemsFromMap(
  rawItems: { productId: string; variant: string; quantity: number }[]
): Promise<{
  persistedItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[];
  hydratedItems: HydratedCartItem[];
}> {
  const validIds = Array.from(
    new Set(rawItems.map((i) => i.productId).filter((id) => mongoose.isValidObjectId(id)))
  );

  if (validIds.length === 0) {
    return { persistedItems: [], hydratedItems: [] };
  }

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const persistedItems: {
    product: mongoose.Types.ObjectId;
    variant: string;
    quantity: number;
  }[] = [];
  const hydratedItems: HydratedCartItem[] = [];

  for (const item of rawItems) {
    const product = productMap.get(item.productId);
    if (!product) {
      // Deleted or inactive products are dropped
      continue;
    }

    const variant = item.variant.trim() || product.variants[0] || "Standard";
    const clampedQuantity =
      product.stock > 0
        ? Math.min(Math.max(1, item.quantity), product.stock)
        : item.quantity;

    persistedItems.push({
      product: new mongoose.Types.ObjectId(item.productId),
      variant,
      quantity: clampedQuantity,
    });

    hydratedItems.push({
      productId: product._id.toString(),
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/products/headphones.jpg",
      variant,
      quantity: clampedQuantity,
      stock: product.stock,
    });
  }

  return { persistedItems, hydratedItems };
}

export async function getUserCart(userId: string): Promise<HydratedCartItem[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return [];
  }

  const raw = cart.items.map((i) => ({
    productId: i.product.toString(),
    variant: i.variant || "Standard",
    quantity: i.quantity,
  }));

  const { persistedItems, hydratedItems } = await hydrateItemsFromMap(raw);

  // Clean up any dropped deleted/inactive items in DB if count changed
  if (persistedItems.length !== cart.items.length) {
    await Cart.updateOne(
      { user: userId },
      { $set: { items: persistedItems } }
    );
  }

  return hydratedItems;
}

/**
 * Merges incoming guest/local cart items with the user's existing DB cart:
 * - Same product+variant -> quantities summed (capped at current stock)
 * - New items appended
 * - Deleted/inactive products dropped
 */
export async function syncAndMergeCart(
  userId: string,
  incomingItems: CartSyncItemInput[]
): Promise<HydratedCartItem[]> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const mergedMap = new Map<
    string,
    { productId: string; variant: string; quantity: number }
  >();

  for (const item of existingCart?.items ?? []) {
    const productId = item.product.toString();
    const variant = item.variant || "Standard";
    const key = makeKey(productId, variant);
    const prev = mergedMap.get(key);
    mergedMap.set(key, {
      productId,
      variant,
      quantity: (prev?.quantity ?? 0) + item.quantity,
    });
  }

  for (const item of incomingItems) {
    if (!mongoose.isValidObjectId(item.productId)) continue;
    const variant = item.variant?.trim() || "Standard";
    const key = makeKey(item.productId, variant);
    const prev = mergedMap.get(key);
    mergedMap.set(key, {
      productId: item.productId,
      variant,
      quantity: (prev?.quantity ?? 0) + item.quantity,
    });
  }

  const { persistedItems, hydratedItems } = await hydrateItemsFromMap(
    Array.from(mergedMap.values())
  );

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: persistedItems } },
    { upsert: true, new: true }
  );

  return hydratedItems;
}

export async function replaceUserCart(
  userId: string,
  incomingItems: CartSyncItemInput[]
): Promise<HydratedCartItem[]> {
  await connectToDatabase();

  const dedupedMap = new Map<
    string,
    { productId: string; variant: string; quantity: number }
  >();

  for (const item of incomingItems) {
    if (!mongoose.isValidObjectId(item.productId)) continue;
    const variant = item.variant?.trim() || "Standard";
    const key = makeKey(item.productId, variant);
    const prev = dedupedMap.get(key);
    dedupedMap.set(key, {
      productId: item.productId,
      variant,
      quantity: (prev?.quantity ?? 0) + item.quantity,
    });
  }

  const { persistedItems, hydratedItems } = await hydrateItemsFromMap(
    Array.from(dedupedMap.values())
  );

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: persistedItems } },
    { upsert: true, new: true }
  );

  return hydratedItems;
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );
}
