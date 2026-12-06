"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCartActions } from "@/lib/hooks/useCartActions";
import type { SerializedProduct } from "@/lib/services/product.service";
import { WishlistButton } from "./WishlistButton";

export function ProductDetailClient({
  product,
}: {
  product: SerializedProduct;
}) {
  const variants = product.variants.length > 0 ? product.variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [pending, setPending] = useState(false);
  const [added, setAdded] = useState(false);
  const { addItem } = useCartActions();

  const outOfStock = product.stock <= 0;

  async function handleAddToCart() {
    if (outOfStock || pending) return;
    setPending(true);
    await addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/products/headphones.jpg",
      variant: selectedVariant,
      quantity,
      stock: product.stock,
    });
    setPending(false);
    setAdded(true);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Variant
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {variants.map((variant) => {
            const isSelected = variant === selectedVariant;
            return (
              <button
                key={variant}
                type="button"
                onClick={() => {
                  setSelectedVariant(variant);
                  setAdded(false);
                }}
                aria-pressed={isSelected}
                className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                  isSelected
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                }`}
              >
                {variant}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Quantity
        </p>
        <div className="mt-2 flex items-center gap-4">
          <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={outOfStock || quantity <= 1}
              aria-label="Decrease quantity"
              className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-10 text-center text-sm font-semibold text-slate-900">
              {outOfStock ? 0 : quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                setQuantity((q) => Math.min(product.stock, q + 1))
              }
              disabled={outOfStock || quantity >= product.stock}
              aria-label="Increase quantity"
              className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs text-slate-500">
            {outOfStock
              ? "Currently out of stock"
              : `${product.stock} available in stock`}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock || pending}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
        >
          {outOfStock ? (
            "Out of Stock"
          ) : added ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              {pending ? "Adding..." : "Add to Cart"}
            </>
          )}
        </button>

        <WishlistButton productId={product.id} variant="button" />
      </div>

      {added && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>
            Added <strong>{quantity}x</strong> {selectedVariant} to your cart.
          </span>
          <Link href="/cart" className="font-semibold underline">
            View Cart
          </Link>
        </div>
      )}
    </div>
  );
}
