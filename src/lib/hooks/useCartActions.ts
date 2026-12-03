"use client";

import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { useCartStore, type CartItem } from "@/lib/stores/cart.store";

async function persistCartToServer(items: CartItem[]): Promise<CartItem[] | null> {
  try {
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "replace",
        items: items.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        })),
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { items?: CartItem[] };
    return data.items ?? null;
  } catch {
    return null;
  }
}

export function useCartActions() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const addItem = useCallback(
    async (item: CartItem) => {
      useCartStore.getState().addItem(item);
      if (isAuthenticated) {
        const updated = await persistCartToServer(
          useCartStore.getState().items
        );
        if (updated) {
          useCartStore.getState().setItems(updated);
        }
      }
    },
    [isAuthenticated]
  );

  const increaseQuantity = useCallback(
    async (productId: string, variant: string) => {
      useCartStore.getState().increaseQuantity(productId, variant);
      if (isAuthenticated) {
        const updated = await persistCartToServer(
          useCartStore.getState().items
        );
        if (updated) {
          useCartStore.getState().setItems(updated);
        }
      }
    },
    [isAuthenticated]
  );

  const decreaseQuantity = useCallback(
    async (productId: string, variant: string) => {
      useCartStore.getState().decreaseQuantity(productId, variant);
      if (isAuthenticated) {
        const updated = await persistCartToServer(
          useCartStore.getState().items
        );
        if (updated) {
          useCartStore.getState().setItems(updated);
        }
      }
    },
    [isAuthenticated]
  );

  const removeItem = useCallback(
    async (productId: string, variant: string) => {
      useCartStore.getState().removeItem(productId, variant);
      if (isAuthenticated) {
        const updated = await persistCartToServer(
          useCartStore.getState().items
        );
        if (updated) {
          useCartStore.getState().setItems(updated);
        }
      }
    },
    [isAuthenticated]
  );

  const clearCart = useCallback(async () => {
    useCartStore.getState().clearCart();
    if (isAuthenticated) {
      await persistCartToServer([]);
    }
  }, [isAuthenticated]);

  return {
    addItem,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  };
}
