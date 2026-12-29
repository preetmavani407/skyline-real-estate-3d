"use client";

import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";
import { SEED_FAQS } from "@/lib/data/seed";

export default function FaqPage() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const filtered = SEED_FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHero
        eyebrow="Help Center"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about 3D visualization, RERA compliance, atomic apartment locks, Razorpay security, and home loans."
      />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex items-center h-12 px-4 rounded-full bg-white border border-navy/12 shadow-sm">
          <Search className="w-4 h-4 text-gold-dark mr-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions (e.g., RERA, Razorpay, GLB, Gujarati)..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <div className="space-y-3">
          {filtered.map((item, idx) => (
            <div key={item.q} className="bg-white rounded-2xl border border-navy/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpen(open === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-navy"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    open === idx ? "rotate-180 text-gold-dark" : ""
                  }`}
                />
              </button>
              {open === idx && (
                <div className="px-6 pb-5 text-sm text-[#4A5568] leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
