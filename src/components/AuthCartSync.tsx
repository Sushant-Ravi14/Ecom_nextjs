"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore, type CartItem } from "@/lib/stores/cart.store";

/**
 * Synchronizes localStorage Zustand cart with MongoDB Cart on login and session load:
 * - Fresh login (syncedForUserId !== userId): merges local guest cart with DB cart via PUT /api/cart (mode: "merge")
 * - Existing session refresh (syncedForUserId === userId): refreshes authoritative DB cart via GET /api/cart
 */
export function AuthCartSync() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s._hasHydrated);
  const inFlightForUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hasHydrated) return;
    if (status !== "authenticated" || !session?.user?.id) {
      inFlightForUserRef.current = null;
      return;
    }

    const userId = session.user.id;
    if (inFlightForUserRef.current === userId) return;
    inFlightForUserRef.current = userId;

    const { syncedForUserId, items, setItems, setSyncedForUserId } =
      useCartStore.getState();

    async function syncCart() {
      try {
        if (syncedForUserId !== userId) {
          const res = await fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: "merge",
              items: items.map((i) => ({
                productId: i.productId,
                variant: i.variant,
                quantity: i.quantity,
              })),
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as { items?: CartItem[] };
            setItems(data.items ?? []);
            setSyncedForUserId(userId);
          }
        } else {
          const res = await fetch("/api/cart", { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as { items?: CartItem[] };
            setItems(data.items ?? []);
          }
        }
      } catch (err) {
        console.error("Cart sync error:", err);
      }
    }

    void syncCart();
  }, [hasHydrated, status, session?.user?.id]);

  return null;
}
