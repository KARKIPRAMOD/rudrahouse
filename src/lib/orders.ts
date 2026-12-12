import "server-only";
import type Stripe from "stripe";
import { db } from "./db";

/**
 * Move a PENDING order to CANCELLED (or REFUNDED) and put its reserved stock back.
 * Only the call that wins the PENDING -> X transition restores stock, so repeated
 * webhook deliveries are safe.
 */
export async function releaseOrderStock(orderId: string, status: "CANCELLED" | "REFUNDED" = "CANCELLED") {
  return db.$transaction(async (tx) => {
    const moved = await tx.order.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status } });
    if (moved.count === 0) return false;
    const items = await tx.orderItem.findMany({ where: { orderId, variantId: { not: null } } });
    for (const item of items) {
      await tx.variant.update({ where: { id: item.variantId! }, data: { stock: { increment: item.quantity } } });
    }
    return true;
  });
}

/** Record a paid Checkout Session against its order. Safe to call more than once. */
export async function markOrderPaid(session: Stripe.Checkout.Session) {
  const orderId = session.metadata?.orderId ?? session.client_reference_id;
  if (!orderId) return false;

  const shipping = session.collected_information?.shipping_details;
  const res = await db.order.updateMany({
    where: { id: orderId, status: "PENDING" },
    data: {
      status: "PAID",
      paidAt: new Date(),
      email: session.customer_details?.email ?? null,
      customerName: shipping?.name ?? session.customer_details?.name ?? null,
      phone: session.customer_details?.phone ?? null,
      shippingAddress: (shipping?.address ?? session.customer_details?.address ?? undefined) as object | undefined,
      shipping: session.total_details?.amount_shipping ?? undefined,
      total: session.amount_total ?? undefined,
      paymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
      stripeSessionId: session.id,
    },
  });
  return res.count > 0;
}
