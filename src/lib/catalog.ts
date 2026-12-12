import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import type { Prisma } from "@/generated/prisma/client";
import type { Kind, Origin } from "./labels";

export const CATALOG_TAG = "catalog";

export type VariantDTO = {
  id: string;
  sku: string;
  label: string;
  sizeMm: number | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  certLab: string | null;
  xray: boolean;
};

export type ProductDTO = {
  id: string;
  slug: string;
  name: string;
  sanskritName: string | null;
  mukhi: number;
  origin: Origin;
  kind: Kind;
  deity: string | null;
  planet: string | null;
  summary: string;
  description: string;
  images: string[];
  featured: boolean;
  category: { slug: string; name: string };
  variants: VariantDTO[];
  fromPrice: number;
  inStock: boolean;
};

const productInclude = {
  category: { select: { slug: true, name: true } },
  variants: { orderBy: [{ sortOrder: "asc" }, { price: "asc" }] },
} satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

// Plain, serialisable objects: Decimal and Date do not cross the cache boundary cleanly.
function toDTO(p: ProductRow): ProductDTO {
  const variants = p.variants.map((v) => ({
    id: v.id,
    sku: v.sku,
    label: v.label,
    sizeMm: v.sizeMm === null ? null : Number(v.sizeMm),
    price: v.price,
    compareAtPrice: v.compareAtPrice,
    stock: v.stock,
    certLab: v.certLab,
    xray: v.xray,
  }));
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    sanskritName: p.sanskritName,
    mukhi: p.mukhi,
    origin: p.origin,
    kind: p.kind,
    deity: p.deity,
    planet: p.planet,
    summary: p.summary,
    description: p.description,
    images: p.images,
    featured: p.featured,
    category: p.category,
    variants,
    fromPrice: variants.length ? Math.min(...variants.map((v) => v.price)) : 0,
    inStock: variants.some((v) => v.stock > 0),
  };
}

export type ProductFilter = {
  mukhi?: number;
  origin?: Origin;
  kind?: Kind;
  category?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "mukhi";
};

export async function getProducts(filter: ProductFilter = {}): Promise<ProductDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const rows = await db.product.findMany({
    where: {
      active: true,
      ...(filter.mukhi ? { mukhi: filter.mukhi } : {}),
      ...(filter.origin ? { origin: filter.origin } : {}),
      ...(filter.kind ? { kind: filter.kind } : {}),
      ...(filter.category ? { category: { slug: filter.category } } : {}),
    },
    include: productInclude,
    orderBy: [{ mukhi: "asc" }, { origin: "asc" }],
  });

  const products = rows.map(toDTO);
  switch (filter.sort) {
    case "price-asc":
      return products.sort((a, b) => a.fromPrice - b.fromPrice);
    case "price-desc":
      return products.sort((a, b) => b.fromPrice - a.fromPrice);
    case "mukhi":
      return products;
    default:
      return products.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}

export async function getProduct(slug: string): Promise<ProductDTO | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const row = await db.product.findFirst({ where: { slug, active: true }, include: productInclude });
  return row ? toDTO(row) : null;
}

export async function getCategories() {
  "use cache";
  cacheLife("days");
  cacheTag(CATALOG_TAG);
  return db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { slug: true, name: true, description: true } });
}

/** One entry per mukhi (1–14): the cheapest single bead of that mukhi, for the home page dial. */
export async function getMukhiIndex() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const beads = await getProducts({ kind: "BEAD" });
  const byMukhi = new Map<number, ProductDTO>();
  for (const p of beads) {
    const current = byMukhi.get(p.mukhi);
    if (!current || (p.origin === "NEPAL" && current.origin !== "NEPAL")) byMukhi.set(p.mukhi, p);
  }
  return [...byMukhi.values()]
    .sort((a, b) => a.mukhi - b.mukhi)
    .map((p) => ({
      mukhi: p.mukhi,
      slug: p.slug,
      name: p.name,
      sanskritName: p.sanskritName,
      deity: p.deity,
      planet: p.planet,
      origin: p.origin,
      fromPrice: p.fromPrice,
    }));
}

export async function getAllSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return db.product.findMany({ where: { active: true }, select: { slug: true, updatedAt: true } });
}
