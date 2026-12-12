import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { setOrderStatus, updateVariant } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-ash-100 text-ink-soft",
  PAID: "bg-sindoor text-ash-50",
  FULFILLED: "bg-ink text-ash-50",
  CANCELLED: "bg-ash-100 text-ink-soft line-through",
  REFUNDED: "bg-ash-100 text-ink-soft",
};

type Address = { line1?: string; line2?: string; city?: string; state?: string; postal_code?: string; country?: string };

async function Orders() {
  await connection();
  const orders = await db.order.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { items: true } });
  if (!orders.length) return <p className="mt-6 text-ink-soft">No orders yet. Paid orders appear here as soon as Stripe confirms them.</p>;

  return (
    <div className="mt-6 overflow-x-auto rounded-[20px] bg-ash-50/70 ring-1 ring-ink/5">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
          <tr>
            <th className="p-4">Order</th>
            <th className="p-4">Customer</th>
            <th className="p-4">Items</th>
            <th className="p-4">Total</th>
            <th className="p-4">Status</th>
            <th className="p-4" />
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {orders.map((o) => {
            const a = (o.shippingAddress ?? {}) as Address;
            return (
              <tr key={o.id} className="align-top">
                <td className="p-4 font-mono">
                  #{o.number}
                  <span className="block text-[11px] text-ink-soft">{o.createdAt.toISOString().slice(0, 16).replace("T", " ")}</span>
                </td>
                <td className="p-4">
                  {o.customerName ?? "—"}
                  <span className="block text-xs text-ink-soft">{o.email}</span>
                  <span className="block text-xs text-ink-soft">{o.phone}</span>
                  {a.line1 && (
                    <span className="mt-1 block text-xs text-ink-soft">
                      {[a.line1, a.line2, a.city, a.state, a.postal_code, a.country].filter(Boolean).join(", ")}
                    </span>
                  )}
                </td>
                <td className="p-4">
                  {o.items.map((i) => (
                    <span key={i.id} className="block">
                      {i.quantity} × {i.productName} <span className="text-xs text-ink-soft">({i.variantLabel}, {i.sku})</span>
                    </span>
                  ))}
                </td>
                <td className="p-4 font-semibold">{formatMoney(o.total, o.currency)}</td>
                <td className="p-4">
                  <span className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${STATUS_STYLE[o.status]}`}>{o.status}</span>
                </td>
                <td className="p-4">
                  {o.status === "PAID" && (
                    <form action={setOrderStatus}>
                      <input type="hidden" name="id" value={o.id} />
                      <input type="hidden" name="status" value="FULFILLED" />
                      <button className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-ash-50 hover:bg-bark">Mark shipped</button>
                    </form>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

async function Inventory() {
  await connection();
  const products = await db.product.findMany({
    orderBy: [{ mukhi: "asc" }, { origin: "asc" }],
    include: { variants: { orderBy: { sortOrder: "asc" } } },
  });
  return (
    <div className="mt-6 grid gap-3">
      {products.map((p) => (
        <details key={p.id} className="rounded-[20px] bg-ash-50/70 p-4 ring-1 ring-ink/5">
          <summary className="cursor-pointer font-semibold">
            {p.name}{" "}
            <span className="font-mono text-xs font-normal text-ink-soft">
              {p.variants.reduce((n, v) => n + v.stock, 0)} in stock
            </span>
          </summary>
          <div className="mt-3 grid gap-2">
            {p.variants.map((v) => (
              <form key={v.id} action={updateVariant} className="flex flex-wrap items-end gap-3 text-sm">
                <input type="hidden" name="id" value={v.id} />
                <span className="w-56">
                  {v.label}
                  <span className="block font-mono text-[11px] text-ink-soft">{v.sku}</span>
                </span>
                <label className="grid gap-1 text-xs text-ink-soft">
                  Stock
                  <input name="stock" type="number" min={0} defaultValue={v.stock} className="w-24 rounded-lg bg-white px-2 py-1.5 text-sm text-ink ring-1 ring-ink/20" />
                </label>
                <label className="grid gap-1 text-xs text-ink-soft">
                  Price
                  <input name="price" type="number" min={0} step="0.01" defaultValue={(v.price / 100).toFixed(2)} className="w-32 rounded-lg bg-white px-2 py-1.5 text-sm text-ink ring-1 ring-ink/20" />
                </label>
                <button className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-ash-50 hover:bg-bark">Save</button>
              </form>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-12 md:px-8">
      <h1 className="font-display text-5xl">Admin</h1>
      <section className="mt-10">
        <h2 className="font-display text-3xl">Orders</h2>
        <Suspense fallback={<div className="mt-6 h-40 animate-pulse rounded-[20px] bg-ash-50/50" />}>
          <Orders />
        </Suspense>
      </section>
      <section className="mt-16">
        <h2 className="font-display text-3xl">Stock and prices</h2>
        <p className="mt-2 text-sm text-ink-soft">Changes appear on the shop within seconds.</p>
        <Suspense fallback={<div className="mt-6 h-40 animate-pulse rounded-[20px] bg-ash-50/50" />}>
          <Inventory />
        </Suspense>
      </section>
    </div>
  );
}
