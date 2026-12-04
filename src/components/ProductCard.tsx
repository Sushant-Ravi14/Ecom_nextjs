import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import type { SerializedProduct } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/format";
import { WishlistButton } from "./WishlistButton";
import { QuickAddToCartButton } from "./QuickAddToCartButton";

export function ProductCard({ product }: { product: SerializedProduct }) {
  const imageSrc = product.images[0] || "/images/products/headphones.jpg";

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-md">
      <Link href={`/products/${product.id}`} className="relative block aspect-square bg-slate-100">
        <Image
          src={imageSrc}
          alt={product.name}
          fill
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute right-3 top-3">
          <WishlistButton productId={product.id} variant="icon" />
        </div>
        {product.stock === 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            Out of Stock
          </span>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            Only {product.stock} left
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span>{product.brand}</span>
          <span>{product.category}</span>
        </div>

        <Link
          href={`/products/${product.id}`}
          className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-indigo-600"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1 text-xs text-slate-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-slate-900">
            {product.numReviews > 0 ? product.rating.toFixed(1) : "New"}
          </span>
          {product.numReviews > 0 && (
            <span className="text-slate-400">({product.numReviews})</span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-base font-bold text-slate-900">
              {formatPrice(product.price)}
            </span>
          </div>
          <QuickAddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
}
