"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

export function ClearLocalCartOnSuccess({ userId }: { userId: string }) {
  useEffect(() => {
    useCartStore.getState().setItems([]);
    useCartStore.getState().setSyncedForUserId(userId);
  }, [userId]);

  return null;
}
