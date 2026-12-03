"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";

export function CartBadge() {
  const hasHydrated = useCartStore((s) => s._hasHydrated);
  const totalCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  return (
    <Link
      href="/cart"
      aria-label="Shopping cart"
      className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
    >
      <ShoppingBag className="h-4 w-4 text-slate-700" />
      <span className="hidden sm:inline">Cart</span>
      {hasHydrated ? (
        <span
          data-testid="cart-badge-count"
          className="inline-flex min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 py-0.5 text-xs font-semibold text-white"
        >
          {totalCount}
        </span>
      ) : (
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-xs text-transparent">
          0
        </span>
      )}
    </Link>
  );
}
