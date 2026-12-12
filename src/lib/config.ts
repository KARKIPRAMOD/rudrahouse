export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const CURRENCY = (process.env.NEXT_PUBLIC_CURRENCY ?? "inr").toLowerCase();

/** Orders at or above this subtotal ship free (minor units). */
export const FREE_SHIPPING_THRESHOLD = 2_000_00;
/** Flat shipping fee below the threshold (minor units). */
export const SHIPPING_FEE = 150_00;
export const MAX_QTY_PER_LINE = 10;
