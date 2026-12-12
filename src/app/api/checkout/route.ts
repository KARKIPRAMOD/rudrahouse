import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { z } from "zod";
import { CATALOG_TAG } from "@/lib/catalog";
import { CURRENCY, FREE_SHIPPING_THRESHOLD, MAX_QTY_PER_LINE, SHIPPING_FEE, SITE_URL } from "@/lib/config";
import { db } from "@/lib/db";
import { releaseOrderStock } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

const Body = z.object({
  items: z
    .array(z.object({ variantId: z.string().min(1).max(40), qty: z.number().int().min(1).max(MAX_QTY_PER_LINE) }))
    .min(1)
    .max(30),
});

class StockError extends Error {
  constructor(public variantId: string, public available: number) {
    super("Not enough stock");
  }
}

const SHIP_COUNTRIES = (process.env.SHIP_COUNTRIES ?? "IN")
  .split(",")
  .map((c) => c.trim().toUpperCase())
  .filter(Boolean) as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[];

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Your cart could not be read. Refresh the page and try again." }, { status: 400 });

  // Merge duplicate lines so one variant cannot dodge the stock check.
  const qtyById = new Map<string, number>();
  for (const i of parsed.data.items) qtyById.set(i.variantId, (qtyById.get(i.variantId) ?? 0) + i.qty);

  const variants = await db.variant.findMany({
    where: { id: { in: [...qtyById.keys()] }, product: { active: true } },
    include: { product: { select: { name: true, slug: true, images: true } } },
  });
  if (variants.length !== qtyById.size) {
    return NextResponse.json(
      { error: "An item in your cart is no longer available. Remove it and try again.", missing: [...qtyById.keys()].filter((id) => !variants.some((v) => v.id === id)) },
      { status: 409 },
    );
  }

  const lines = variants.map((v) => ({ variant: v, qty: qtyById.get(v.id)! }));
  const subtotal = lines.reduce((n, l) => n + l.variant.price * l.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  // Reserve stock and create the order in one transaction. The conditional decrement
  // means two buyers can never both take the last collector bead.
  let order;
  try {
    order = await db.$transaction(async (tx) => {
      for (const { variant, qty } of lines) {
        const res = await tx.variant.updateMany({ where: { id: variant.id, stock: { gte: qty } }, data: { stock: { decrement: qty } } });
        if (res.count === 0) {
          const fresh = await tx.variant.findUnique({ where: { id: variant.id }, select: { stock: true } });
          throw new StockError(variant.id, fresh?.stock ?? 0);
        }
      }
      return tx.order.create({
        data: {
          currency: CURRENCY,
          subtotal,
          shipping,
          total: subtotal + shipping,
          items: {
            create: lines.map(({ variant, qty }) => ({
              variantId: variant.id,
              productName: variant.product.name,
              variantLabel: variant.label,
              sku: variant.sku,
              unitPrice: variant.price,
              quantity: qty,
            })),
          },
        },
      });
    });
  } catch (e) {
    if (e instanceof StockError) {
      const v = variants.find((x) => x.id === e.variantId)!;
      return NextResponse.json(
        {
          error:
            e.available > 0
              ? `Only ${e.available} left of ${v.product.name} (${v.label}). Lower the quantity and try again.`
              : `${v.product.name} (${v.label}) has just sold out. Remove it to continue.`,
          variantId: e.variantId,
          available: e.available,
        },
        { status: 409 },
      );
    }
    throw e;
  }

  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      client_reference_id: order.id,
      metadata: { orderId: order.id },
      payment_intent_data: { metadata: { orderId: order.id } },
      line_items: lines.map(({ variant, qty }) => ({
        quantity: qty,
        price_data: {
          currency: CURRENCY,
          unit_amount: variant.price,
          product_data: {
            name: variant.product.name,
            description: variant.label,
            metadata: { sku: variant.sku },
            ...(variant.product.images[0]?.startsWith("https://") ? { images: [variant.product.images[0]] } : {}),
          },
        },
      })),
      shipping_address_collection: {
        allowed_countries: SHIP_COUNTRIES,
      },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: shipping === 0 ? "Free insured shipping" : "Insured shipping",
            fixed_amount: { amount: shipping, currency: CURRENCY },
            delivery_estimate: { minimum: { unit: "business_day", value: 3 }, maximum: { unit: "business_day", value: 8 } },
          },
        },
      ],
      phone_number_collection: { enabled: true },
      billing_address_collection: "auto",
      // Stock is held for 30 minutes (Stripe's minimum), then released by the webhook.
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${SITE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/cart?cancelled=1`,
    });

    await db.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } });
    revalidateTag(CATALOG_TAG, "max");
    return NextResponse.json({ url: session.url });
  } catch (e) {
    // Could not open a payment page: put the stock back.
    await releaseOrderStock(order.id, "CANCELLED");
    console.error("Stripe checkout failed", e);
    return NextResponse.json({ error: "Payment could not be started. Try again in a moment." }, { status: 502 });
  }
}
