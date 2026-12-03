"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

interface CartState {
  items: CartItem[];
  syncedForUserId: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setSyncedForUserId: (userId: string | null) => void;
  setItems: (items: CartItem[]) => void;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
}

function clampQty(qty: number, stock: number): number {
  if (stock <= 0) return 1;
  return Math.min(Math.max(1, qty), stock);
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      syncedForUserId: null,
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      setSyncedForUserId: (userId) => set({ syncedForUserId: userId }),

      setItems: (items) => set({ items }),

      addItem: (incoming) =>
        set((state) => {
          if (incoming.stock <= 0) return state;
          const variant = incoming.variant.trim() || "Standard";
          const existingIdx = state.items.findIndex(
            (i) => i.productId === incoming.productId && i.variant === variant
          );

          if (existingIdx > -1) {
            const updated = [...state.items];
            const existing = updated[existingIdx];
            const maxStock = incoming.stock ?? existing.stock;
            updated[existingIdx] = {
              ...existing,
              name: incoming.name,
              price: incoming.price,
              image: incoming.image,
              stock: maxStock,
              quantity: clampQty(existing.quantity + incoming.quantity, maxStock),
            };
            return { items: updated };
          }

          return {
            items: [
              ...state.items,
              {
                ...incoming,
                variant,
                quantity: clampQty(incoming.quantity, incoming.stock),
              },
            ],
          };
        }),

      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),

      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId === productId && i.variant === variant) {
              return { ...i, quantity: clampQty(i.quantity + 1, i.stock) };
            }
            return i;
          }),
        })),

      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items
            .map((i) => {
              if (i.productId === productId && i.variant === variant) {
                const nextQty = i.quantity - 1;
                return nextQty >= 1 ? { ...i, quantity: nextQty } : null;
              }
              return i;
            })
            .filter((i): i is CartItem => i !== null),
        })),

      clearCart: () => set({ items: [], syncedForUserId: null }),
    }),
    {
      name: "ecom-cart-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        syncedForUserId: state.syncedForUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
