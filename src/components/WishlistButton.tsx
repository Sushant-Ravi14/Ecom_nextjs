"use client";

import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export function WishlistButton({
  productId,
  variant = "icon",
}: {
  productId: string;
  variant?: "icon" | "button";
}) {
  const hasHydrated = useWishlistStore((s) => s._hasHydrated);
  const wishlisted = useWishlistStore((s) => s.items.includes(productId));
  const toggle = useWishlistStore((s) => s.toggle);

  const active = hasHydrated && wishlisted;

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={() => toggle(productId)}
        aria-pressed={active}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
          active
            ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
        }`}
      >
        <Heart className={`h-4 w-4 ${active ? "fill-rose-500 text-rose-500" : ""}`} />
        {active ? "Wishlisted" : "Add to Wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border bg-white/90 backdrop-blur transition ${
        active
          ? "border-rose-200 text-rose-600 hover:bg-rose-50"
          : "border-slate-200 text-slate-500 hover:text-rose-600"
      }`}
    >
      <Heart className={`h-4 w-4 ${active ? "fill-rose-500 text-rose-500" : ""}`} />
    </button>
  );
}
