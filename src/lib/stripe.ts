import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export function stripe() {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key || key.includes("...")) throw new Error("STRIPE_SECRET_KEY is not set. Add it to .env.");
    client = new Stripe(key);
  }
  return client;
}
