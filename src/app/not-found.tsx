import Link from "next/link";
import { BeadArt } from "@/components/bead-art";

export default function NotFound() {
  return (
    <div className="mx-auto grid max-w-3xl place-items-center px-5 pt-20 text-center">
      <BeadArt mukhi={4} className="w-40 opacity-80" />
      <h1 className="mt-8 font-display text-5xl">This page is not here.</h1>
      <p className="mt-3 text-ink-soft">The bead may have sold, or the link may be mistyped.</p>
      <Link href="/shop" className="mt-8 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-ash-50 hover:bg-bark">
        Browse the shop
      </Link>
    </div>
  );
}
