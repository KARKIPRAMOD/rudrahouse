"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ORIGIN_LABEL, type Origin } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { BeadArt } from "./bead-art";

export type MukhiEntry = {
  mukhi: number;
  slug: string;
  name: string;
  sanskritName: string | null;
  deity: string | null;
  planet: string | null;
  origin: Origin;
  fromPrice: number;
};

export function MukhiDial({ entries, initial = 5 }: { entries: MukhiEntry[]; initial?: number }) {
  const [selected, setSelected] = useState(() => entries.find((e) => e.mukhi === initial) ?? entries[0]);
  const [rotation, setRotation] = useState(0.35);
  const frame = useRef(0);

  // Slow turn so you can see the faces run pole to pole. Off when reduced motion is requested.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = performance.now();
    const tick = (now: number) => {
      setRotation((r) => r + ((now - last) / 1000) * 0.22);
      last = now;
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, []);

  if (!selected) return null;

  return (
    <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
      <div className="relative mx-auto aspect-square w-full max-w-[460px]">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 grid place-items-center font-deva text-[clamp(5rem,16vw,11rem)] leading-none text-ink/[0.06]"
        >
          {selected.mukhi}
        </span>
        <BeadArt mukhi={selected.mukhi} rotation={rotation} className="relative h-full w-full" title={selected.name} />
      </div>

      <div className="md:w-64">
        <p id="dial-label" className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">
          Choose a mukhi
        </p>
        <div role="radiogroup" aria-labelledby="dial-label" className="mt-3 grid grid-cols-7 gap-1.5">
          {entries.map((e) => {
            const active = e.mukhi === selected.mukhi;
            return (
              <button
                key={e.mukhi}
                role="radio"
                aria-checked={active}
                onClick={() => setSelected(e)}
                className={`aspect-square rounded-full font-mono text-sm transition ${
                  active ? "bg-ink text-ash-50" : "bg-ash-50/60 text-ink hover:bg-ash-50"
                }`}
              >
                {e.mukhi}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-6 border-t border-ink/15 pt-5">
          <p className="font-deva text-3xl leading-tight text-bark" lang="sa">
            {selected.sanskritName}
          </p>
          <p className="mt-1 font-semibold">{selected.name}</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-xs">
            <dt className="text-ink-soft">Deity</dt>
            <dd>{selected.deity ?? "—"}</dd>
            <dt className="text-ink-soft">Planet</dt>
            <dd>{selected.planet ?? "—"}</dd>
            <dt className="text-ink-soft">Origin</dt>
            <dd>{ORIGIN_LABEL[selected.origin]}</dd>
          </dl>
          <Link
            href={`/product/${selected.slug}`}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-sindoor px-5 py-2.5 text-sm font-semibold text-ash-50 transition hover:bg-bark"
          >
            View {selected.mukhi} mukhi · from {formatMoney(selected.fromPrice)}
          </Link>
        </div>
      </div>
    </div>
  );
}
