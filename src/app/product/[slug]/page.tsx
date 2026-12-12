import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { BeadArt } from "@/components/bead-art";
import { ProductCard } from "@/components/product-card";
import { getAllSlugs, getProduct, getProducts, type ProductDTO } from "@/lib/catalog";
import { CURRENCY, SITE_URL } from "@/lib/config";
import { KIND_LABEL, ORIGIN_LABEL } from "@/lib/labels";

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Bead not found" };
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { title: product.name, description: product.summary, images: product.images.slice(0, 1) },
  };
}

function JsonLd({ product }: { product: ProductDTO }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    sku: product.variants[0]?.sku,
    brand: { "@type": "Brand", name: "Rudra House" },
    ...(product.images.length ? { image: product.images } : {}),
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      name: v.label,
      price: (v.price / 100).toFixed(2),
      priceCurrency: CURRENCY.toUpperCase(),
      availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/product/${product.slug}`,
    })),
  };
  return (
    <script
      type="application/ld+json"
      // Escape "<" so catalog text can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

async function Related({ product }: { product: ProductDTO }) {
  const all = await getProducts({ origin: product.origin });
  const related = all.filter((p) => p.id !== product.id).slice(0, 4);
  if (!related.length) return null;
  return (
    <section className="mt-24">
      <h2 className="font-display text-4xl">Also from {ORIGIN_LABEL[product.origin]}</h2>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {related.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

async function ProductDetail({ params }: { params: PageProps<"/product/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const certLabs = [...new Set(product.variants.map((v) => v.certLab).filter(Boolean))];
  const xray = product.variants.some((v) => v.xray);
  const sizes = product.variants.map((v) => v.sizeMm).filter((n): n is number => n !== null);

  return (
    <>
      <JsonLd product={product} />
      <nav aria-label="Breadcrumb" className="font-mono text-xs text-ink-soft">
        <Link href="/shop" className="hover:text-sindoor">
          Shop
        </Link>
        {" / "}
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-sindoor">
          {product.category.name}
        </Link>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-square overflow-hidden rounded-[36px] bg-ash-50/70 ring-1 ring-ink/5">
            {product.images[0] ? (
              <Image src={product.images[0]} alt={product.name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            ) : (
              <BeadArt mukhi={product.mukhi} kind={product.kind} className="absolute inset-0 m-auto h-[80%] w-[80%]" title={product.name} />
            )}
            {product.kind === "BEAD" && (
              <p className="absolute bottom-5 left-6 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">
                {product.mukhi} {product.mukhi === 1 ? "face" : "faces"}, pole to pole
              </p>
            )}
          </div>
        </div>

        <div>
          {product.sanskritName && (
            <p className="font-deva text-3xl text-bark" lang="sa">
              {product.sanskritName}
            </p>
          )}
          <h1 className="mt-1 font-display text-5xl leading-[0.95] md:text-6xl">{product.name}</h1>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">{product.summary}</p>

          <div className="mt-8">
            <AddToCart product={product} />
          </div>

          {/* Styled after a lab report: the thing buyers of genuine beads actually check */}
          <section aria-labelledby="report" className="mt-10 rounded-[24px] border border-dashed border-ink/30 bg-ash-50/60 p-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="report" className="font-mono text-xs uppercase tracking-[0.2em]">
                Bead report
              </h2>
              <span className="font-mono text-[11px] text-gold">● Certified</span>
            </div>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 font-mono text-[13px]">
              <dt className="text-ink-soft">Form</dt>
              <dd>{KIND_LABEL[product.kind]}</dd>
              <dt className="text-ink-soft">Mukhi</dt>
              <dd>{product.mukhi}</dd>
              <dt className="text-ink-soft">Origin</dt>
              <dd>{ORIGIN_LABEL[product.origin]}</dd>
              {product.deity && (
                <>
                  <dt className="text-ink-soft">Deity</dt>
                  <dd>{product.deity}</dd>
                </>
              )}
              {product.planet && (
                <>
                  <dt className="text-ink-soft">Planet</dt>
                  <dd>{product.planet}</dd>
                </>
              )}
              {sizes.length > 0 && (
                <>
                  <dt className="text-ink-soft">Size</dt>
                  <dd>
                    {Math.min(...sizes)}
                    {sizes.length > 1 && `–${Math.max(...sizes)}`} mm
                  </dd>
                </>
              )}
              <dt className="text-ink-soft">Certified by</dt>
              <dd>{certLabs.join(", ") || "—"}</dd>
              <dt className="text-ink-soft">X-ray</dt>
              <dd>{xray ? "Included" : "Not needed under 8 mukhi"}</dd>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-ink-soft">
              Your bead ships with its numbered report. You can check the number with the lab.
            </p>
          </section>

          <div className="mt-10 max-w-prose space-y-4 leading-relaxed">
            <h2 className="font-display text-3xl">About this bead</h2>
            <p>{product.description}</p>
            <p className="text-sm text-ink-soft">
              Traditional associations are shared as tradition. They are not medical advice or a promise of results.
            </p>
          </div>
        </div>
      </div>

      <Related product={product} />
    </>
  );
}

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-10 md:px-8">
      <Suspense
        fallback={
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-[36px] bg-ash-50/50" />
            <div className="h-96 animate-pulse rounded-[28px] bg-ash-50/40" />
          </div>
        }
      >
        <ProductDetail params={params} />
      </Suspense>
    </div>
  );
}
