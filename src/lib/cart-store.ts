"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MAX_QTY_PER_LINE } from "./config";
import type { Kind } from "./labels";

/** Display snapshot only. Prices are re-read from the database at checkout. */
export type CartLine = {
  variantId: string;
  slug: string;
  productName: string;
  variantLabel: string;
  mukhi: number;
  kind: Kind;
  price: number;
  maxQty: number;
  qty: number;
};

type CartState = {
  lines: CartLine[];
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

const clamp = (qty: number, max: number) => Math.max(1, Math.min(qty, max, MAX_QTY_PER_LINE));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line, qty = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variantId === line.variantId);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.variantId === line.variantId ? { ...l, ...line, qty: clamp(l.qty + qty, line.maxQty) } : l,
              ),
            };
          }
          return { lines: [...s.lines, { ...line, qty: clamp(qty, line.maxQty) }] };
        }),
      setQty: (variantId, qty) =>
        set((s) => ({ lines: s.lines.map((l) => (l.variantId === variantId ? { ...l, qty: clamp(qty, l.maxQty) } : l)) })),
      remove: (variantId) => set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "rudrahouse-cart", version: 1 },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty * l.price, 0);
