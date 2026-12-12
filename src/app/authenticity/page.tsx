import type { Metadata } from "next";
import Link from "next/link";
import { BeadArt } from "@/components/bead-art";

export const metadata: Metadata = {
  title: "How we certify",
  description: "How Rudra House checks every rudraksha: face counting, X-ray and independent lab certification, and the fakes we refuse to sell.",
};

const fakes = [
  {
    title: "Carved or deepened faces",
    body: "Extra lines cut into a cheaper bead to turn a 5 mukhi into a 'rare' one. Under magnification a carved line has tool marks and breaks the natural texture.",
  },
  {
    title: "Glued beads",
    body: "Two halves, or extra segments, joined with resin. An X-ray shows a seam and a chamber count that does not match the faces.",
  },
  {
    title: "Bhadraksha sold as rudraksha",
    body: "A look-alike seed from a different tree. It is lighter, its texture is shallower, and a lab identifies it at once.",
  },
  {
    title: "A cheap round one mukhi",
    body: "The round one-face bead from Nepal is so rare that almost every one offered online is fake. We sell the genuine half-moon form and tell you so.",
  },
  {
    title: "Wood or resin moulds",
    body: "Pressed copies with perfectly regular faces and a texture that repeats from bead to bead. No two real beads are alike.",
  },
];

export default function AuthenticityPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-12 md:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bark">Our standard</p>
          <h1 className="mt-4 font-display text-[clamp(3rem,7vw,6rem)] leading-[0.9]">
            Genuine,
            <br />
            or not listed.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            Rudraksha is one of the most faked items in the spiritual market. So we hold every bead to the same test
            before it goes on the site, and we send the evidence with it.
          </p>
        </div>
        <BeadArt mukhi={11} className="mx-auto w-full max-w-sm" />
      </div>

      <section className="mt-20 grid gap-12 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-4xl">What we check</h2>
          <dl className="mt-6 space-y-5">
            {[
              ["Faces", "Each line must run unbroken from pole to pole, with natural texture inside the groove."],
              ["Size and weight", "Measured in millimetres and grams, and recorded on the report."],
              ["Seed chambers", "From 8 mukhi up, an X-ray confirms one inner chamber per face."],
              ["Lab report", "An independent lab issues a numbered certificate. You can check the number with them."],
            ].map(([t, b]) => (
              <div key={t} className="grid grid-cols-[140px_1fr] gap-4 border-t border-ink/15 pt-4">
                <dt className="font-mono text-xs uppercase tracking-[0.16em] text-ink-soft">{t}</dt>
                <dd className="leading-relaxed">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="rounded-[28px] bg-ink p-8 text-ash-100">
          <h2 className="font-display text-4xl text-ash-50">Our promise</h2>
          <p className="mt-4 leading-relaxed text-ash-300">
            If an independent lab of your choice finds that a bead we sold is not genuine, or not the mukhi we listed,
            send it back with the report and we refund you in full, including shipping.
          </p>
          <Link href="/shop" className="mt-8 inline-block rounded-full bg-sindoor px-6 py-3 text-sm font-semibold text-ash-50 hover:bg-bark">
            Shop certified beads
          </Link>
        </div>
      </section>

      <section id="fakes" className="mt-24 scroll-mt-24">
        <h2 className="font-display text-4xl md:text-5xl">Fakes we refuse to sell</h2>
        <p className="mt-3 max-w-xl text-ink-soft">Know these before you buy a rudraksha anywhere, including from us.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {fakes.map((f) => (
            <article key={f.title} className="rounded-[24px] border border-dashed border-ink/30 p-6">
              <h3 className="text-lg font-semibold">
                <span className="mr-2 text-sindoor" aria-hidden>
                  ✕
                </span>
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
