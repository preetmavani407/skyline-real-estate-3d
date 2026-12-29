"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Keep error surfaced safely for monitoring tools without exposing secrets
    console.error("SKYLINE boundary caught:", error.message);
  }, [error]);

  return (
    <div className="min-h-screen bg-navy text-white flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center mb-6">
        <AlertTriangle className="w-8 h-8 text-gold-light" />
      </div>
      <p className="text-[11px] uppercase tracking-[0.24em] text-gold font-semibold">
        Temporary Interruption
      </p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
        Something went unexpectedly wrong
      </h1>
      <p className="text-sm text-white/65 max-w-md mt-3 leading-relaxed">
        We safely intercepted this rendering issue so no booking or payment data
        was affected. Retry below or return to the homepage.
      </p>
      {error.digest && (
        <p className="text-[11px] font-mono text-white/40 mt-3">
          Ref: {error.digest}
        </p>
      )}
      <div className="flex flex-wrap gap-3 mt-7 justify-center">
        <button
          type="button"
          onClick={reset}
          className="h-11 px-6 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold inline-flex items-center gap-2 transition-colors"
        >
          <RotateCcw className="w-4 h-4" /> Try Again
        </button>
        <Link
          href="/"
          className="h-11 px-6 rounded-full border border-white/25 hover:border-gold text-white text-xs font-semibold inline-flex items-center"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
