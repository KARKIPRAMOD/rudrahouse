"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { CATALOG_TAG } from "@/lib/catalog";
import { db } from "@/lib/db";

async function requireAdmin() {
  // Defence in depth: proxy.ts already guards /admin, but actions are callable endpoints.
  if (!isAdminAuthorized((await headers()).get("authorization"))) throw new Error("Not authorised");
}

export async function setOrderStatus(formData: FormData) {
  await requireAdmin();
  const { id, status } = z
    .object({ id: z.string().min(1), status: z.enum(["PAID", "FULFILLED"]) })
    .parse({ id: formData.get("id"), status: formData.get("status") });
  await db.order.update({ where: { id }, data: { status } });
  revalidatePath("/admin");
}

export async function updateVariant(formData: FormData) {
  await requireAdmin();
  const { id, stock, price } = z
    .object({ id: z.string().min(1), stock: z.coerce.number().int().min(0).max(100000), price: z.coerce.number().min(0).max(10_000_000) })
    .parse({ id: formData.get("id"), stock: formData.get("stock"), price: formData.get("price") });
  await db.variant.update({ where: { id }, data: { stock, price: Math.round(price * 100) } });
  revalidateTag(CATALOG_TAG, "max");
  revalidatePath("/admin");
}
