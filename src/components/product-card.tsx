import Image from "next/image";
import Link from "next/link";
import type { ProductDTO } from "@/lib/catalog";
import { ORIGIN_LABEL } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { BeadArt } from "./bead-art";

export function ProductCard({ product }: { product: ProductDTO }) {
  const certified = product.variants.some((v) => v.certLab);
  const xray = product.variants.some((v) => v.xray);
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group relative flex flex-col rounded-[24px] bg-ash-50/70 p-2.5 sm:rounded-[28px] sm:p-4 ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:bg-ash-50 hover:shadow-[0_18px_40px_-24px_rgba(30,23,18,0.45)]"
    >
      <div className="relative aspect-square overflow-hidden rounded-[22px] bg-ash-100">
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <BeadArt
            mukhi={product.mukhi}
            kind={product.kind}
            className="absolute inset-0 m-auto h-[78%] w-[78%] transition-transform duration-500 group-hover:rotate-6"
            title={product.name}
          />
        )}
        {product.kind === "BEAD" && (
          <span className="absolute left-3 top-3 font-display text-3xl leading-none text-ink/80">{product.mukhi}</span>
        )}
        {!product.inStock && (
          <span className="absolute right-3 top-3 rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-ash-50">
            Sold out
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pt-4">
        {product.sanskritName && (
          <p className="font-deva text-sm text-bark" lang="sa">
            {product.sanskritName}
          </p>
        )}
        <h3 className="mt-0.5 text-sm font-semibold sm:text-[15px] leading-snug">{product.name}</h3>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink-soft sm:text-[11px]">
          {ORIGIN_LABEL[product.origin]}
          {certified && " · Certified"}
          {xray && " · X-ray"}
        </p>
        <p className="mt-auto pt-3 text-sm">
          <span className="text-ink-soft">From </span>
          <span className="font-semibold">{formatMoney(product.fromPrice)}</span>
        </p>
      </div>
    </Link>
  );
}
