"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-20 text-center">
      <h1 className="font-display text-5xl">This page did not load.</h1>
      <p className="mt-3 text-ink-soft">Something went wrong on our side. Your cart is saved.</p>
      <button onClick={reset} className="mt-8 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-ash-50 hover:bg-bark">
        Try again
      </button>
    </div>
  );
}
