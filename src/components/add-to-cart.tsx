"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductDTO } from "@/lib/catalog";
import { useCart } from "@/lib/cart-store";
import { formatMoney } from "@/lib/money";

export function AddToCart({ product }: { product: ProductDTO }) {
  const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const variant = product.variants.find((v) => v.id === variantId);

  if (!variant) return null;
  const soldOut = variant.stock <= 0;

  function handleAdd() {
    if (!variant || soldOut) return;
    add({
      variantId: variant.id,
      slug: product.slug,
      productName: product.name,
      variantLabel: variant.label,
      mukhi: product.mukhi,
      kind: product.kind,
      price: variant.price,
      maxQty: variant.stock,
    });
    setAdded(true);
  }

  return (
    <div>
      <fieldset>
        <legend className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">Size</legend>
        <div className="mt-3 grid gap-2">
          {product.variants.map((v) => {
            const active = v.id === variantId;
            return (
              <label
                key={v.id}
                className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl px-4 py-3 ring-1 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sindoor ${
                  active ? "bg-ash-50 ring-ink" : "ring-ink/15 hover:ring-ink/40"
                } ${v.stock <= 0 ? "opacity-55" : ""}`}
              >
                <input
                  type="radio"
                  name="variant"
                  value={v.id}
                  checked={active}
                  onChange={() => {
                    setVariantId(v.id);
                    setAdded(false);
                  }}
                  className="sr-only"
                />
                <span>
                  <span className="block text-sm font-semibold">{v.label}</span>
                  <span className="block font-mono text-[11px] text-ink-soft">
                    {v.stock <= 0 ? "Sold out" : v.stock <= 5 ? `${v.stock} in hand` : "In stock"}
                    {v.xray && " · X-ray report"}
                  </span>
                </span>
                <span className="text-right text-sm">
                  <span className="font-semibold">{formatMoney(v.price)}</span>
                  {v.compareAtPrice && v.compareAtPrice > v.price && (
                    <span className="block text-xs text-ink-soft line-through">{formatMoney(v.compareAtPrice)}</span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className="rounded-full bg-sindoor px-7 py-3.5 text-sm font-semibold text-ash-50 transition hover:bg-bark disabled:cursor-not-allowed disabled:bg-ink/30"
        >
          {soldOut ? "Sold out" : `Add to cart · ${formatMoney(variant.price)}`}
        </button>
        <p aria-live="polite" className="text-sm">
          {added && (
            <>
              Added.{" "}
              <Link href="/cart" className="font-semibold text-sindoor underline underline-offset-4">
                Go to cart
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
