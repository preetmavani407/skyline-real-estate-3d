"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/components/providers/app-providers";
import { SEED_APARTMENTS } from "@/lib/data/seed";

export function CompareTray() {
  const pathname = usePathname();
  const { compareIds, toggleCompare, clearCompare } = useApp();

  if (
    compareIds.length === 0 ||
    pathname === "/compare" ||
    pathname === "/explorer-3d" ||
    pathname === "/apartment-3d" ||
    pathname === "/virtual-tour"
  ) {
    return null;
  }

  const selected = compareIds
    .map((id) => SEED_APARTMENTS.find((a) => a.id === id))
    .filter(Boolean);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 no-print"
      >
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-navy/95 backdrop-blur-xl border border-gold/40 shadow-2xl text-white">
          <Scale className="w-4 h-4 text-gold shrink-0" />
          <div className="hidden sm:flex items-center gap-1.5">
            {selected.map((apt) => (
              <span
                key={apt!.id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-medium"
              >
                {apt!.flat_number}
                <button
                  type="button"
                  onClick={() => toggleCompare(apt!.id)}
                  aria-label={`Remove ${apt!.flat_number}`}
                  className="hover:text-gold-light"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <span className="sm:hidden text-xs font-medium">
            {selected.length} units selected
          </span>
          <Link
            href="/compare"
            className="px-3.5 py-1.5 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Compare ({selected.length})
          </Link>
          <button
            type="button"
            onClick={clearCompare}
            className="text-white/55 hover:text-white text-xs px-1"
            aria-label="Clear compare"
          >
            Clear
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
