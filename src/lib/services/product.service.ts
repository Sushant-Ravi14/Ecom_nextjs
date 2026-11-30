import mongoose, { type FilterQuery, type SortOrder } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type IProduct } from "@/models/Product";
import { Order } from "@/models/Order";
import type { ProductInput, ProductPatchInput } from "@/lib/validations/product.schema";
import { NotFoundError, ValidationError } from "@/lib/errors";

export interface SerializedProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListQuery {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export interface ProductListResult {
  products: SerializedProduct[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function serializeProduct(
  doc: Pick<
    IProduct,
    | "_id"
    | "name"
    | "description"
    | "price"
    | "stock"
    | "category"
    | "subCategory"
    | "brand"
    | "images"
    | "variants"
    | "rating"
    | "numReviews"
    | "isActive"
    | "createdAt"
    | "updatedAt"
  >
): SerializedProduct {
  return {
    id: doc._id.toString(),
    name: doc.name,
    description: doc.description,
    price: doc.price,
    stock: doc.stock,
    category: doc.category,
    subCategory: doc.subCategory,
    brand: doc.brand,
    images: doc.images ?? [],
    variants: doc.variants?.length ? doc.variants : ["Standard"],
    rating: Number((doc.rating ?? 0).toFixed(1)),
    numReviews: doc.numReviews ?? 0,
    isActive: doc.isActive ?? true,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : "",
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listProducts(
  query: ProductListQuery = {}
): Promise<ProductListResult> {
  await connectToDatabase();

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const filter: FilterQuery<IProduct> = {};
  if (!query.includeInactive) {
    filter.isActive = true;
  }

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  if (query.category && query.category.trim()) {
    filter.category = new RegExp(`^${escapeRegex(query.category.trim())}$`, "i");
  }

  if (query.subCategory && query.subCategory.trim()) {
    filter.subCategory = new RegExp(
      `^${escapeRegex(query.subCategory.trim())}$`,
      "i"
    );
  }

  if (query.brand && query.brand.trim()) {
    filter.brand = new RegExp(`^${escapeRegex(query.brand.trim())}$`, "i");
  }

  if (
    typeof query.minPrice === "number" &&
    !Number.isNaN(query.minPrice) &&
    query.minPrice >= 0
  ) {
    filter.price = { ...(filter.price as object), $gte: query.minPrice };
  }

  if (
    typeof query.maxPrice === "number" &&
    !Number.isNaN(query.maxPrice) &&
    query.maxPrice > 0
  ) {
    filter.price = { ...(filter.price as object), $lte: query.maxPrice };
  }

  let sortObj: Record<string, SortOrder> = { createdAt: -1 };
  switch (query.sort) {
    case "price_asc":
      sortObj = { price: 1, createdAt: -1 };
      break;
    case "price_desc":
      sortObj = { price: -1, createdAt: -1 };
      break;
    case "rating":
      sortObj = { rating: -1, numReviews: -1, createdAt: -1 };
      break;
    case "newest":
    default:
      sortObj = { createdAt: -1 };
      break;
  }

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map(serializeProduct),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProductById(
  id: string,
  options: { includeInactive?: boolean } = {}
): Promise<SerializedProduct | null> {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  await connectToDatabase();
  const filter: FilterQuery<IProduct> = { _id: id };
  if (!options.includeInactive) {
    filter.isActive = true;
  }

  const doc = await Product.findOne(filter).lean();
  return doc ? serializeProduct(doc) : null;
}

export async function getFilterOptions(): Promise<{
  categories: string[];
  subCategories: string[];
  brands: string[];
  categoryTree: { category: string; subCategories: string[]; count: number }[];
}> {
  await connectToDatabase();

  const [categories, subCategories, brands, tree] = await Promise.all([
    Product.distinct("category", { isActive: true }),
    Product.distinct("subCategory", { isActive: true }),
    Product.distinct("brand", { isActive: true }),
    Product.aggregate<{
      _id: string;
      subCategories: string[];
      count: number;
    }>([
      { $match: { isActive: true } },
      {
        $group: {
          _id: "$category",
          subCategories: { $addToSet: "$subCategory" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  return {
    categories: (categories as string[]).sort(),
    subCategories: (subCategories as string[]).sort(),
    brands: (brands as string[]).sort(),
    categoryTree: tree.map((t) => ({
      category: t._id,
      subCategories: t.subCategories.sort(),
      count: t.count,
    })),
  };
}

export async function getHomeShowcaseProducts(): Promise<{
  featured: SerializedProduct[];
  newArrivals: SerializedProduct[];
  categories: { category: string; count: number; sampleImage: string }[];
}> {
  await connectToDatabase();

  const [featuredDocs, newArrivalDocs, categoryAgg] = await Promise.all([
    Product.find({ isActive: true, stock: { $gt: 0 } })
      .sort({ rating: -1, numReviews: -1, createdAt: 1 })
      .limit(4)
      .lean(),
    Product.find({ isActive: true }).sort({ createdAt: 1 }).limit(8).lean(),
    Product.aggregate<{ _id: string; count: number; imagesList: string[][] }>([
      { $match: { isActive: true } },
      { $sort: { createdAt: 1 } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          imagesList: { $push: "$images" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  return {
    featured: featuredDocs.map(serializeProduct),
    newArrivals: newArrivalDocs.map(serializeProduct),
    categories: categoryAgg.map((c) => {
      const flatImages = c.imagesList.flat().filter(Boolean);
      const preferredJpg = flatImages.find((img) => img.endsWith(".jpg"));
      return {
        category: c._id,
        count: c.count,
        sampleImage:
          preferredJpg || flatImages[0] || "/images/products/headphones.jpg",
      };
    }),
  };
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<SerializedProduct[]> {
  if (!mongoose.isValidObjectId(productId)) return [];
  await connectToDatabase();

  const docs = await Product.find({
    _id: { $ne: new mongoose.Types.ObjectId(productId) },
    category,
    isActive: true,
  })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return docs.map(serializeProduct);
}

export async function getTopProductIdsForStaticParams(
  limit = 20
): Promise<string[]> {
  try {
    await connectToDatabase();
    const docs = await Product.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("_id")
      .lean();
    return docs.map((d) => d._id.toString());
  } catch {
    return [];
  }
}

export async function createProduct(
  input: ProductInput
): Promise<SerializedProduct> {
  await connectToDatabase();
  const created = await Product.create(input);
  return serializeProduct(created);
}

export async function updateProduct(
  id: string,
  input: ProductPatchInput
): Promise<SerializedProduct> {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid product ID");
  }
  await connectToDatabase();

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new NotFoundError("Product not found");
  }

  return serializeProduct(updated);
}

export async function deleteProduct(id: string): Promise<{
  id: string;
  softDeleted: boolean;
}> {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid product ID");
  }
  await connectToDatabase();

  const existing = await Product.findById(id);
  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  const hasOrderHistory = await Order.exists({ "items.product": existing._id });
  if (hasOrderHistory) {
    existing.isActive = false;
    await existing.save();
    return { id: existing._id.toString(), softDeleted: true };
  }

  await Product.deleteOne({ _id: existing._id });
  return { id: existing._id.toString(), softDeleted: false };
}
