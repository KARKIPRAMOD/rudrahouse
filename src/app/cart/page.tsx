import type { Metadata } from "next";
import { Suspense } from "react";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-12 md:px-8">
      <h1 className="font-display text-5xl md:text-6xl">Your cart</h1>
      <Suspense fallback={<div className="mt-10 h-64 animate-pulse rounded-[28px] bg-ash-50/50" />}>
        <CartView />
      </Suspense>
    </div>
  );
}
