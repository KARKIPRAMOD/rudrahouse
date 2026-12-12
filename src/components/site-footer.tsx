import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-ash-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
        <div>
          <p className="font-display text-3xl">Rudra House</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ash-300">
            Genuine rudraksha from Nepal and Java. Every bead is counted, measured and certified before we list it,
            and it ships with its report.
          </p>
          <p className="mt-6 font-deva text-lg text-ash-300" lang="sa">
            ॐ नमः शिवाय
          </p>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ash-300">Shop</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/shop?origin=NEPAL">Nepal beads</Link></li>
            <li><Link className="hover:text-white" href="/shop?origin=INDONESIA">Java beads</Link></li>
            <li><Link className="hover:text-white" href="/shop?category=malas-bracelets">Malas & bracelets</Link></li>
            <li><Link className="hover:text-white" href="/shop?category=rare-beads">Rare beads</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ash-300">Trust</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/authenticity">How we certify</Link></li>
            <li><Link className="hover:text-white" href="/authenticity#fakes">Fakes we refuse to sell</Link></li>
            <li><Link className="hover:text-white" href="/cart">Your cart</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-ash-300 md:px-8">
          Payments are processed securely by Stripe. Traditional associations are shared as tradition, not as medical
          advice.
        </p>
      </div>
    </footer>
  );
}
