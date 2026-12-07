"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartActions } from "@/lib/hooks/useCartActions";
import type { SerializedProduct } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/format";

export function WishlistClient() {
  const hasHydrated = useWishlistStore((s) => s._hasHydrated);
  const wishlistIds = useWishlistStore((s) => s.items);
  const remove = useWishlistStore((s) => s.remove);
  const { addItem } = useCartActions();

  const [products, setProducts] = useState<SerializedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasHydrated) return;
    if (wishlistIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function loadProducts() {
      setLoading(true);
      try {
        const res = await fetch("/api/products?limit=48", {
          cache: "no-store",
        });
        if (res.ok) {
          const data = (await res.json()) as { products: SerializedProduct[] };
          if (!cancelled) {
            setProducts(
              data.products.filter((p) => wishlistIds.includes(p.id))
            );
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, [hasHydrated, wishlistIds]);

  if (!hasHydrated || loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-44 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-44 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
        <Heart className="mx-auto h-9 w-9 text-slate-400" />
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Your wishlist is empty
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Tap the heart icon on any product to save it here.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {products.map((product) => (
        <div
          key={product.id}
          className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4"
        >
          <Link
            href={`/products/${product.id}`}
            className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
          >
            <Image
              src={product.images[0] || "/images/products/headphones.jpg"}
              alt={product.name}
              fill
              className="object-cover"
            />
          </Link>
          <div className="flex flex-1 flex-col">
            <Link
              href={`/products/${product.id}`}
              className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
            >
              {product.name}
            </Link>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {formatPrice(product.price)}
            </p>
            <div className="mt-auto flex items-center gap-2 pt-3">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() =>
                  void addItem({
                    productId: product.id,
                    name: product.name,
                    price: product.price,
                    image:
                      product.images[0] || "/images/products/headphones.svg",
                    variant: product.variants[0] || "Standard",
                    quantity: 1,
                    stock: product.stock,
                  })
                }
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:bg-slate-300"
              >
                {product.stock > 0 ? "Move to Cart" : "Out of Stock"}
              </button>
              <button
                type="button"
                onClick={() => remove(product.id)}
                aria-label={`Remove ${product.name} from wishlist`}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
