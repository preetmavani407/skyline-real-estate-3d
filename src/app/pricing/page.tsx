"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";
import { CostSheetCalculator } from "@/components/shared/cost-sheet-calculator";
import { useApp } from "@/components/providers/app-providers";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { PAYMENT_PLANS } from "@/lib/data/seed";
import { formatINR } from "@/lib/utils";

export default function PricingPage() {
  const { projects } = useLiveCatalog();
  const { t } = useApp();

  return (
    <div>
      <PageHero
        eyebrow={t.pages.pricingEyebrow}
        title={t.pages.pricingTitle}
        subtitle={t.pages.pricingSubtitle}
      />

      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        {/* Project Price Bands */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {projects.map((p) => (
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

        {/* Full Interactive State Tax & CLP Cost Sheet with Branded PDF Export */}
        <CostSheetCalculator
          initialValue={16000000}
          initialState="Gujarat"
          projectName="SKYLINE Residences Portfolio"
        />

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
      </section>
    </div>
  );
}
