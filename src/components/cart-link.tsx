"use client";

import Link from "next/link";
import { cartCount, useCart } from "@/lib/cart-store";
import { useHydrated } from "@/lib/use-hydrated";

export function CartLink() {
  const hydrated = useHydrated();
  const count = useCart((s) => cartCount(s.lines));
  const shown = hydrated ? count : 0;
  return (
    <Link
      href="/cart"
      className="group inline-flex items-center gap-2 rounded-full border border-ink/80 px-4 py-1.5 text-sm font-medium transition-colors hover:bg-ink hover:text-ash-50"
      aria-label={`Cart, ${shown} item${shown === 1 ? "" : "s"}`}
    >
      Cart
      <span
        className={`grid h-5 min-w-5 place-items-center rounded-full px-1 font-mono text-[11px] ${
          shown ? "bg-sindoor text-ash-50" : "bg-ink/10 text-ink-soft group-hover:bg-ash-50/20 group-hover:text-ash-50"
        }`}
      >
        {shown}
      </span>
    </Link>
  );
}
