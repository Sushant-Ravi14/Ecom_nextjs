"use client";

import { useState } from "react";
import { ShoppingBag, Check } from "lucide-react";
import { useCartActions } from "@/lib/hooks/useCartActions";
import type { SerializedProduct } from "@/lib/services/product.service";

export function QuickAddToCartButton({
  product,
}: {
  product: SerializedProduct;
}) {
  const { addItem } = useCartActions();
  const [added, setAdded] = useState(false);
  const [pending, setPending] = useState(false);

  const outOfStock = product.stock <= 0;

  async function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || pending) return;
    setPending(true);
    await addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/products/headphones.jpg",
      variant: product.variants[0] || "Standard",
      quantity: 1,
      stock: product.stock,
    });
    setPending(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={outOfStock || pending}
      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
    >
      {outOfStock ? (
        "Out of Stock"
      ) : added ? (
        <>
          <Check className="h-3.5 w-3.5" />
          Added
        </>
      ) : (
        <>
          <ShoppingBag className="h-3.5 w-3.5" />
          Add to Cart
        </>
      )}
    </button>
  );
}
