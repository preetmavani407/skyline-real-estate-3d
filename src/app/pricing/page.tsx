"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";
import { PAYMENT_PLANS, SEED_PROJECTS } from "@/lib/data/seed";
import { formatINR } from "@/lib/utils";

const STATE_RATES: Record<string, { stamp: number; reg: number; gst: number }> = {
  Gujarat: { stamp: 4.9, reg: 1.0, gst: 5.0 },
  Maharashtra: { stamp: 6.0, reg: 1.0, gst: 5.0 },
  Karnataka: { stamp: 5.0, reg: 1.0, gst: 5.0 },
};

export default function PricingPage() {
  const [unitValue, setUnitValue] = useState(16000000);
  const [state, setState] = useState("Gujarat");
  const rate = STATE_RATES[state] ?? STATE_RATES.Gujarat;
  const stamp = Math.round((unitValue * rate.stamp) / 100);
  const reg = Math.round((unitValue * rate.reg) / 100);
  const gst = Math.round((unitValue * rate.gst) / 100);
  const total = unitValue + stamp + reg + gst;

  return (
    <div>
      <PageHero
        eyebrow="Transparent INR Pricing"
        title="Pricing & Payment Plans"
        subtitle="Review structured milestone payment schedules, compare project price bands, and estimate Indian GST, stamp duty, and registration upfront."
      />

      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        {/* Project Price Bands */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {SEED_PROJECTS.map((p) => (
            <div key={p.id} className="bg-white rounded-3xl p-6 border border-navy/8 space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
                {p.city}
              </div>
              <h3 className="font-display text-lg font-semibold text-navy">{p.name}</h3>
              <div className="font-display text-2xl font-semibold tabular-nums text-navy">
                {formatINR(p.starting_price, true)} – {formatINR(p.max_price, true)}
              </div>
              <p className="text-xs text-[#64748B]">{p.available_apartments} available · {p.rera_id}</p>
              <Link
                href={`/flats?project=${p.slug}`}
                className="inline-flex h-9 px-4 rounded-full bg-navy text-white text-xs font-semibold items-center"
              >
                Inspect Units →
              </Link>
            </div>
          ))}
        </div>

        {/* Payment Plans */}
        <div>
          <h2 className="font-display text-2xl font-semibold text-navy mb-6">
            Structured Payment Schedules
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PAYMENT_PLANS.map((plan) => (
              <div key={plan.id} className="bg-white rounded-3xl p-7 border border-navy/8 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-navy">{plan.name}</h3>
                    <p className="text-xs text-[#64748B] mt-1">{plan.summary}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-gold/15 text-gold-dark text-[11px] font-semibold whitespace-nowrap">
                    {plan.tag}
                  </span>
                </div>
                <div className="space-y-2 pt-3 border-t border-navy/8">
                  {plan.milestones.map((m) => (
                    <div key={m.stage} className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 text-[#1F2937]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {m.stage}
                      </span>
                      <span className="font-bold text-navy tabular-nums">{m.percent}%</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Statutory Tax Estimator */}
        <div className="bg-navy text-white rounded-3xl p-8 border border-gold/25 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold font-semibold">
              Indicative India Outlay Estimator
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">
              Stamp Duty, Registration &amp; GST
            </h2>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-white/75">Agreement Value</span>
                <span className="font-semibold text-gold-light tabular-nums">{formatINR(unitValue)}</span>
              </div>
              <input aria-label="Agreement value"
                type="range"
                min={6000000}
                max={120000000}
                step={1000000}
                value={unitValue}
                onChange={(e) => setUnitValue(Number(e.target.value))}
                className="w-full accent-gold"
              />
            </div>
            <div className="flex gap-2">
              {Object.keys(STATE_RATES).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setState(s)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold ${
                    state === s ? "bg-gold text-navy" : "bg-white/10 text-white"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white/5 rounded-2xl p-6 border border-white/10 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-white/70">Base Agreement Value</span>
              <span className="tabular-nums font-medium">{formatINR(unitValue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/70">Stamp Duty ({rate.stamp}%)</span>
              <span className="tabular-nums font-medium">{formatINR(stamp)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/70">Registration Fee ({rate.reg}%)</span>
              <span className="tabular-nums font-medium">{formatINR(reg)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/70">GST Estimate ({rate.gst}% non-OC)</span>
              <span className="tabular-nums font-medium">{formatINR(gst)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-white/15 font-display text-xl text-gold-light">
              <span>Estimated Total Outlay</span>
              <span className="tabular-nums">{formatINR(total)}</span>
            </div>
            <p className="text-[11px] text-white/45 pt-1">
              *Indicative estimates only. Final taxes depend on occupancy status, state concessions, and applicable statutory notifications at registration.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
