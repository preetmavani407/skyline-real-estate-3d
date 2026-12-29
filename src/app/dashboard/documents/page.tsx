"use client";

import Link from "next/link";
import { FileText, Printer } from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { SEED_PROJECTS } from "@/lib/data/seed";

export default function MyDocumentsPage() {
  const docs = [
    ...SEED_PROJECTS.map((p) => ({
      title: `${p.name} — RERA Disclosure & Specification`,
      type: "RERA Certificate Summary",
      meta: p.rera_id,
      href: `/projects/${p.slug}`,
    })),
    {
      title: "SKYLINE Standard Floor Plan Pack (2D CAD)",
      type: "Floor Plan",
      meta: "1–4 BHK Suites",
      href: "/floor-plan",
    },
    {
      title: "Milestone Payment Plan Matrix (CLP / DPP / 20:80)",
      type: "Pricing Schedule",
      meta: "INR Format",
      href: "/pricing",
    },
  ];

  return (
    <div>
      <PageHero
        eyebrow="Customer Workspace"
        title="My Documents"
        subtitle="Access private allotment letters, verified receipts, RERA disclosures, and printable brochures backed by Supabase private storage."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <DashboardNav />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {docs.map((d) => (
            <div
              key={d.title}
              className="bg-white rounded-3xl p-6 border border-navy/8 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-navy text-gold-light flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-gold-dark font-semibold">
                    {d.type}
                  </div>
                  <h3 className="text-sm font-semibold text-navy mt-0.5">{d.title}</h3>
                  <p className="text-[11px] text-[#64748B] mt-1">{d.meta}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  href={d.href}
                  className="flex-1 h-9 rounded-full bg-navy text-white text-xs font-semibold flex items-center justify-center"
                >
                  Open Document
                </Link>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-9 w-9 rounded-full border border-navy/15 flex items-center justify-center"
                  aria-label="Print"
                >
                  <Printer className="w-4 h-4 text-navy" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
