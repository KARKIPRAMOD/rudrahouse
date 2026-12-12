import Link from "next/link";
import { BeadArt } from "@/components/bead-art";
import { MukhiDial } from "@/components/mukhi-dial";
import { ProductCard } from "@/components/product-card";
import { getMukhiIndex, getProducts } from "@/lib/catalog";

const checks = [
  {
    title: "Sourced from growers",
    body: "We buy from families who harvest in eastern Nepal and Java, so we know where every bead came from.",
  },
  {
    title: "Faces counted",
    body: "Under magnification, each face line has to run unbroken from pole to pole. A bead with a glued or carved line is rejected.",
  },
  {
    title: "X-rayed",
    body: "For 8 mukhi and up, an X-ray counts the seed chambers inside. A real bead has one chamber per face.",
  },
  {
    title: "Certified, then listed",
    body: "An independent lab issues a numbered report. It ships with the bead, so you can check it yourself.",
  },
];

export default async function Home() {
  const [index, products] = await Promise.all([getMukhiIndex(), getProducts()]);
  // Products come featured-first, so this tops up with others to fill two full rows.
  const featured = products.slice(0, 8);

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-12 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:pt-20">
        <div className="flex flex-col justify-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bark">
            Genuine rudraksha · certified one bead at a time
          </p>
          <h1 className="mt-5 font-display text-[clamp(3.4rem,8.5vw,7.25rem)] leading-[0.88] tracking-tight">
            Count
            <br />
            the faces.
          </h1>
          <p className="mt-7 max-w-md text-lg leading-relaxed text-ink-soft">
            A rudraksha is named by its <em className="not-italic text-ink">mukhi</em>, the natural lines that run from
            one pole to the other. We count, measure and lab-certify every bead before it reaches you.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-ash-50 transition hover:bg-bark"
            >
              Shop all beads
            </Link>
            <Link
              href="/authenticity"
              className="rounded-full px-6 py-3 text-sm font-semibold ring-1 ring-ink/30 transition hover:ring-ink"
            >
              How we certify
            </Link>
          </div>
        </div>
        <MukhiDial entries={index} />
      </section>

      <section className="border-y border-ink/10 bg-ash-50/50">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
          <h2 className="font-display text-4xl md:text-5xl">How a bead gets to you</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {checks.map((c, i) => (
              <li key={c.title} className="border-t border-ink/20 pt-5">
                <span className="font-mono text-xs text-sindoor">Step {i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{c.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl md:text-5xl">Most chosen</h2>
          <Link href="/shop" className="text-sm font-semibold text-sindoor hover:text-bark">
            See all {products.length} →
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 md:px-8">
        <h2 className="font-display text-4xl md:text-5xl">Nepal or Java?</h2>
        <p className="mt-3 max-w-xl text-ink-soft">
          Same tree, same species. The difference is soil and climate, and it shows in the size and the depth of the
          faces.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {[
            {
              href: "/shop?origin=NEPAL",
              title: "Nepal",
              size: "18–30 mm",
              body: "Large, heavy beads with deep, sharply cut faces and pronounced texture. Chosen for puja and to wear as a single pendant.",
              mukhi: 7,
            },
            {
              href: "/shop?origin=INDONESIA",
              title: "Java",
              size: "6–13 mm",
              body: "Small, dense and smooth, with fine face lines. Light enough for a full mala or a bracelet you wear every day.",
              mukhi: 5,
            },
          ].map((o) => (
            <Link
              key={o.title}
              href={o.href}
              className="group grid grid-cols-[1fr_auto] items-center gap-6 rounded-[28px] bg-ink p-8 text-ash-100 transition hover:bg-bark"
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-ash-300">{o.size}</p>
                <h3 className="mt-2 font-display text-5xl text-ash-50">{o.title}</h3>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-ash-300">{o.body}</p>
                <p className="mt-6 text-sm font-semibold text-ash-50">Shop {o.title} beads →</p>
              </div>
              <BeadArt
                mukhi={o.mukhi}
                className={`${o.title === "Nepal" ? "w-32 md:w-40" : "w-20 md:w-24"} transition-transform duration-500 group-hover:rotate-12`}
              />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
