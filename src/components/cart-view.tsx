"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { cartSubtotal, useCart } from "@/lib/cart-store";
import { FREE_SHIPPING_THRESHOLD, MAX_QTY_PER_LINE, SHIPPING_FEE } from "@/lib/config";
import { formatMoney } from "@/lib/money";
import { useHydrated } from "@/lib/use-hydrated";
import { BeadArt } from "./bead-art";

export function CartView() {
  const hydrated = useHydrated();
  const { lines, setQty, remove } = useCart();
  const cancelled = useSearchParams().get("cancelled") === "1";
  const [error, setError] = useState<string | null>(null);
  const [problemId, setProblemId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!hydrated) return <div className="mt-10 h-64 animate-pulse rounded-[28px] bg-ash-50/50" />;

  if (!lines.length) {
    return (
      <div className="mt-10 rounded-[28px] bg-ash-50/60 p-10 text-center">
        <p className="font-display text-3xl">Your cart is empty.</p>
        <p className="mt-2 text-ink-soft">Start with the mukhi you are looking for, or browse every certified bead.</p>
        <Link href="/shop" className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-ash-50 hover:bg-bark">
          Shop beads
        </Link>
      </div>
    );
  }

  const subtotal = cartSubtotal(lines);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  async function checkout() {
    setPending(true);
    setError(null);
    setProblemId(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })) }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error ?? "Payment could not be started. Try again in a moment.");
        setProblemId(data.variantId ?? data.missing?.[0] ?? null);
        setPending(false);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("You appear to be offline. Check your connection and try again.");
      setPending(false);
    }
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
      <ul className="divide-y divide-ink/10 border-y border-ink/10">
        {lines.map((l) => (
          <li
            key={l.variantId}
            className={`grid grid-cols-[72px_1fr_auto] items-center gap-4 py-5 sm:grid-cols-[96px_1fr_auto_auto] ${
              problemId === l.variantId ? "bg-sindoor/5" : ""
            }`}
          >
            <Link href={`/product/${l.slug}`} className="block aspect-square rounded-2xl bg-ash-50/70 p-2">
              <BeadArt mukhi={l.mukhi} kind={l.kind} className="h-full w-full" title={l.productName} />
            </Link>
            <div>
              <Link href={`/product/${l.slug}`} className="font-semibold hover:text-sindoor">
                {l.productName}
              </Link>
              <p className="font-mono text-xs text-ink-soft">{l.variantLabel}</p>
              <button onClick={() => remove(l.variantId)} className="mt-1 text-xs text-ink-soft underline underline-offset-2 hover:text-sindoor">
                Remove
              </button>
            </div>
            <div className="col-start-2 flex items-center gap-1 sm:col-start-auto" role="group" aria-label={`Quantity of ${l.productName}`}>
              <button
                onClick={() => setQty(l.variantId, l.qty - 1)}
                disabled={l.qty <= 1}
                className="grid h-8 w-8 place-items-center rounded-full ring-1 ring-ink/20 hover:ring-ink disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-8 text-center font-mono text-sm" aria-live="polite">
                {l.qty}
              </span>
              <button
                onClick={() => setQty(l.variantId, l.qty + 1)}
                disabled={l.qty >= Math.min(l.maxQty, MAX_QTY_PER_LINE)}
                className="grid h-8 w-8 place-items-center rounded-full ring-1 ring-ink/20 hover:ring-ink disabled:opacity-40"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <p className="row-start-1 col-start-3 text-right font-semibold sm:col-start-auto sm:row-start-auto">
              {formatMoney(l.price * l.qty)}
            </p>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-[28px] bg-ash-50/70 p-6 ring-1 ring-ink/5 lg:sticky lg:top-24">
        <h2 className="font-display text-3xl">Summary</h2>
        <dl className="mt-5 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd className="font-semibold">{formatMoney(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Insured shipping</dt>
            <dd>{shipping ? formatMoney(shipping) : "Free"}</dd>
          </div>
          {shipping > 0 && (
            <p className="text-xs text-ink-soft">Add {formatMoney(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping.</p>
          )}
          <div className="flex justify-between border-t border-ink/15 pt-3 text-base">
            <dt>Total</dt>
            <dd className="font-semibold">{formatMoney(subtotal + shipping)}</dd>
          </div>
        </dl>

        {cancelled && !error && (
          <p className="mt-4 rounded-xl bg-ash-100 p-3 text-sm">Payment was not completed. Your cart is saved.</p>
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-sindoor/10 p-3 text-sm text-sindoor">
            {error}
          </p>
        )}

        <button
          onClick={checkout}
          disabled={pending}
          className="mt-6 w-full rounded-full bg-sindoor px-6 py-3.5 text-sm font-semibold text-ash-50 transition hover:bg-bark disabled:opacity-60"
        >
          {pending ? "Opening secure payment…" : "Check out securely"}
        </button>
        <p className="mt-3 text-center text-xs text-ink-soft">
          You enter your address and card on Stripe. Prices and stock are confirmed at checkout.
        </p>
      </aside>
    </div>
  );
}
