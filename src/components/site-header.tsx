import Link from "next/link";
import { CartLink } from "./cart-link";

const nav = [
  { href: "/shop", label: "All beads" },
  { href: "/shop?origin=NEPAL", label: "Nepal" },
  { href: "/shop?origin=INDONESIA", label: "Java" },
  { href: "/shop?category=malas-bracelets", label: "Malas" },
  { href: "/authenticity", label: "How we certify" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-ash/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-3 md:px-8">
        <Link href="/" className="flex items-baseline gap-2" aria-label="Rudra House home">
          <span className="font-display text-2xl leading-none tracking-tight">Rudra House</span>
          <span className="hidden font-deva text-base text-bark sm:inline" aria-hidden>
            रुद्र
          </span>
        </Link>
        <nav aria-label="Main" className="hidden flex-1 justify-center gap-6 text-sm text-ink-soft lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="transition-colors hover:text-sindoor">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <Link href="/shop" className="text-sm text-ink-soft hover:text-sindoor lg:hidden">
            Shop
          </Link>
          <CartLink />
        </div>
      </div>
    </header>
  );
}
