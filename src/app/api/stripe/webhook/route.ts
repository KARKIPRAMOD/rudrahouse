import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { CATALOG_TAG } from "@/lib/catalog";
import { markOrderPaid, releaseOrderStock } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });

  let event: Stripe.Event;
  try {
    // The signature is computed over the raw body, so read it as text, not JSON.
    event = stripe().webhooks.constructEvent(await req.text(), signature, secret);
  } catch (e) {
    console.error("Stripe webhook signature check failed", e);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const orderIdOf = (s: Stripe.Checkout.Session) => s.metadata?.orderId ?? s.client_reference_id;

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      // Delayed methods complete the session before the money arrives; wait for async_payment_succeeded.
      if (session.payment_status === "paid" || session.payment_status === "no_payment_required") {
        await markOrderPaid(session);
      }
      break;
    }
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed": {
      const orderId = orderIdOf(event.data.object);
      if (orderId && (await releaseOrderStock(orderId))) revalidateTag(CATALOG_TAG, "max");
      break;
    }
  }

  return NextResponse.json({ received: true });
}
