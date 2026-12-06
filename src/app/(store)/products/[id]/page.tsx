import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Star, ShieldCheck, Truck } from "lucide-react";
import {
  getProductById,
  getTopProductIdsForStaticParams,
} from "@/lib/services/product.service";
import { formatPrice } from "@/lib/format";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductReviewsSection } from "@/components/ProductReviewsSection";
import { RelatedProductsSection } from "@/components/RelatedProductsSection";
import { BackButton } from "@/components/BackButton";

export const revalidate = 60;

export async function generateStaticParams() {
  const ids = await getTopProductIdsForStaticParams(16);
  return ids.map((id) => ({ id }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-slate-900">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${encodeURIComponent(product.category)}`}
            className="hover:text-slate-900"
          >
            {product.category}
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${encodeURIComponent(product.category)}/${encodeURIComponent(product.subCategory)}`}
            className="hover:text-slate-900"
          >
            {product.subCategory}
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-slate-800">{product.name}</span>
        </nav>

        <BackButton fallbackHref="/products" label="Back to Products" />
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
            <Image
              src={product.images[0] || "/images/products/headphones.jpg"}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, i) => (
                <div
                  key={i}
                  className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                >
                  <Image
                    src={img}
                    alt={`${product.name} preview ${i + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <span>{product.brand}</span>
            <span>•</span>
            <span>{product.subCategory}</span>
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>
                {product.numReviews > 0 ? product.rating.toFixed(1) : "No ratings yet"}
              </span>
            </div>
            <span className="text-xs text-slate-500">
              {product.numReviews}{" "}
              {product.numReviews === 1 ? "review" : "reviews"}
            </span>
          </div>

          <p className="mt-5 text-3xl font-extrabold text-slate-900">
            {formatPrice(product.price)}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <ProductDetailClient product={product} />
          </div>

          <div className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-slate-700" />
              <span>Cash on Delivery • Free shipping on orders ₹1,999+</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-slate-700" />
              <span>7-day return request window after delivery</span>
            </div>
          </div>
        </div>
      </div>

      {/* Streaming Reviews Section */}
      <section className="mt-14 border-t border-slate-200 pt-10">
        <h2 className="mb-6 text-xl font-bold text-slate-900">
          Customer Reviews
        </h2>
        <Suspense
          fallback={
            <div className="space-y-4">
              <div className="h-28 animate-pulse rounded-2xl bg-slate-200" />
              <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
            </div>
          }
        >
          <ProductReviewsSection productId={product.id} />
        </Suspense>
      </section>

      {/* Streaming Related Products Section */}
      <Suspense
        fallback={
          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        }
      >
        <RelatedProductsSection
          productId={product.id}
          category={product.category}
        />
      </Suspense>
    </div>
  );
}
