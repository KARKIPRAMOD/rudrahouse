import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ClearCart } from "@/components/clear-cart";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { markOrderPaid } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

async function Confirmation({ searchParams }: { searchParams: PageProps<"/checkout/success">["searchParams"] }) {
  const { session_id } = await searchParams;
  if (typeof session_id !== "string" || !session_id.startsWith("cs_")) {
    return <Missing />;
  }

  let session;
  try {
    session = await stripe().checkout.sessions.retrieve(session_id);
  } catch {
    return <Missing />;
  }
  // Backstop for a delayed webhook: the session itself is authoritative.
  if (session.payment_status === "paid") await markOrderPaid(session);

  const order = await db.order.findUnique({ where: { stripeSessionId: session.id }, include: { items: true } });
  if (!order) return <Missing />;
  const paid = order.status === "PAID" || order.status === "FULFILLED";

  return (
    <>
      {paid && <ClearCart />}
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-bark">Order #{order.number}</p>
      <h1 className="mt-3 font-display text-5xl md:text-6xl">{paid ? "Thank you. Your order is placed." : "Confirming your payment"}</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-soft">
        {paid
          ? `A receipt is on its way to ${order.email ?? "your email"}. We pack each bead with its lab report and send tracking when it ships.`
          : "Your bank is still confirming the payment. This page will show the order once it clears; you will also get an email."}
      </p>
      <ul className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 py-4">
            <span>
              <span className="font-semibold">{i.productName}</span>
              <span className="block font-mono text-xs text-ink-soft">
                {i.variantLabel} × {i.quantity}
              </span>
            </span>
            <span>{formatMoney(i.unitPrice * i.quantity, order.currency)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-soft">Shipping</dt>
          <dd>{order.shipping ? formatMoney(order.shipping, order.currency) : "Free"}</dd>
        </div>
        <div className="flex justify-between text-base font-semibold">
          <dt>Total paid</dt>
          <dd>{formatMoney(order.total, order.currency)}</dd>
        </div>
      </dl>
      <Link href="/shop" className="mt-10 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-ash-50 hover:bg-bark">
        Continue shopping
      </Link>
    </>
  );
}

function Missing() {
  return (
    <>
      <h1 className="font-display text-5xl">We could not find that order.</h1>
      <p className="mt-4 text-ink-soft">
        If you paid, your receipt email has the order details. Otherwise, return to your cart and check out again.
      </p>
      <Link href="/cart" className="mt-8 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-ash-50">
        Go to cart
      </Link>
    </>
  );
}

export default function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-16 md:px-8">
      <Suspense fallback={<p className="font-display text-4xl">Confirming your order…</p>}>
        <Confirmation searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
