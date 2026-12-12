import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { getCategories, getProducts, type ProductFilter } from "@/lib/catalog";
import { KIND_LABEL, ORIGIN_LABEL, type Kind, type Origin } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Shop rudraksha",
  description: "1 to 14 mukhi rudraksha from Nepal and Java, malas and bracelets. Every bead lab-certified.",
};

type Params = Record<string, string | string[] | undefined>;

const SORTS = { featured: "Featured", mukhi: "Mukhi", "price-asc": "Price, low to high", "price-desc": "Price, high to low" } as const;

function parse(sp: Params): ProductFilter {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const mukhi = Number(one("mukhi"));
  const origin = one("origin");
  const kind = one("kind");
  const sort = one("sort");
  return {
    mukhi: Number.isInteger(mukhi) && mukhi >= 1 && mukhi <= 21 ? mukhi : undefined,
    origin: origin && origin in ORIGIN_LABEL ? (origin as Origin) : undefined,
    kind: kind && kind in KIND_LABEL ? (kind as Kind) : undefined,
    category: one("category")?.slice(0, 60),
    sort: sort && sort in SORTS ? (sort as ProductFilter["sort"]) : undefined,
  };
}

function href(filter: ProductFilter, patch: Partial<ProductFilter>) {
  const next = { ...filter, ...patch };
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v !== undefined && v !== "") q.set(k, String(v));
  const s = q.toString();
  return s ? `/shop?${s}` : "/shop";
}

function Chip({ to, active, children }: { to: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={to}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`rounded-full px-3.5 py-1.5 text-sm transition ${
        active ? "bg-ink text-ash-50" : "bg-ash-50/60 text-ink hover:bg-ash-50"
      }`}
    >
      {children}
    </Link>
  );
}

async function Results({ searchParams }: { searchParams: Promise<Params> }) {
  const filter = parse(await searchParams);
  const [products, categories] = await Promise.all([getProducts(filter), getCategories()]);
  const category = categories.find((c) => c.slug === filter.category);
  const filtered = filter.mukhi || filter.origin || filter.kind || filter.category;

  return (
    <>
      <div className="mt-8 space-y-5">
        <div>
          <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">Mukhi</p>
          <div className="flex flex-wrap gap-1.5">
            <Chip to={href(filter, { mukhi: undefined })} active={!filter.mukhi}>
              Any
            </Chip>
            {Array.from({ length: 14 }, (_, i) => i + 1).map((m) => (
              <Chip key={m} to={href(filter, { mukhi: m })} active={filter.mukhi === m}>
                {m}
              </Chip>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-10 gap-y-5">
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">Origin</p>
            <div className="flex flex-wrap gap-1.5">
              <Chip to={href(filter, { origin: undefined })} active={!filter.origin}>
                Any
              </Chip>
              {(Object.keys(ORIGIN_LABEL) as Origin[]).map((o) => (
                <Chip key={o} to={href(filter, { origin: o })} active={filter.origin === o}>
                  {ORIGIN_LABEL[o]}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">Form</p>
            <div className="flex flex-wrap gap-1.5">
              <Chip to={href(filter, { kind: undefined })} active={!filter.kind}>
                Any
              </Chip>
              {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
                <Chip key={k} to={href(filter, { kind: k })} active={filter.kind === k}>
                  {KIND_LABEL[k]}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-5">
        <p className="text-sm text-ink-soft">
          {products.length} {products.length === 1 ? "item" : "items"}
          {category && <> in {category.name}</>}
          {filtered && (
            <>
              {" · "}
              <Link href="/shop" className="font-semibold text-sindoor hover:text-bark">
                Clear filters
              </Link>
            </>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-soft">Sort:</span>
          {(Object.keys(SORTS) as (keyof typeof SORTS)[]).map((s) => {
            const active = (filter.sort ?? "featured") === s;
            return (
              <Link
                key={s}
                href={href(filter, { sort: s === "featured" ? undefined : s })}
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={active ? "font-semibold underline decoration-sindoor underline-offset-4" : "hover:text-sindoor"}
              >
                {SORTS[s]}
              </Link>
            );
          })}
        </div>
      </div>

      {products.length ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-12 rounded-[28px] bg-ash-50/60 p-10 text-center">
          <p className="font-display text-3xl">Nothing matches those filters.</p>
          <p className="mt-2 text-ink-soft">
            We only list beads we have certified in hand. Try another mukhi or origin, or write to us and we will look
            for one.
          </p>
          <Link href="/shop" className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-ash-50">
            Show all beads
          </Link>
        </div>
      )}
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4" aria-busy>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="aspect-[3/4] animate-pulse rounded-[28px] bg-ash-50/50" />
      ))}
    </div>
  );
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-12 md:px-8">
      <h1 className="font-display text-5xl md:text-6xl">The bead room</h1>
      <p className="mt-3 max-w-xl text-ink-soft">
        Every listing is a bead we hold and have certified. Pick by mukhi, by origin, or by how you want to wear it.
      </p>
      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
