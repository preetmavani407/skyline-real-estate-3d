"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, FileText, Printer } from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/shared/status-badge";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { useApp } from "@/components/providers/app-providers";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import {
  downloadAllotmentSummaryPdf,
  downloadBookingReceiptPdf,
} from "@/lib/pdf-generator";
import { formatIndianDate } from "@/lib/utils";

export default function MyDocumentsPage() {
  const { projects } = useLiveCatalog();
  const { localBookings, t } = useApp();
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const downloadProjectPdf = async (slug: string) => {
    const p = projects.find((x) => x.slug === slug);
    if (!p) return;
    setBusyKey(slug);
    try {
      await downloadAllotmentSummaryPdf({
        projectName: p.name,
        city: p.city,
        reraId: p.rera_id,
        builderName: p.builder_name,
        possessionDate: p.possession_date,
        startingPrice: p.starting_price,
        maxPrice: p.max_price,
        availableUnits: p.available_apartments,
        totalUnits: p.total_apartments,
      });
      toast.success(`${p.name} RERA PDF downloaded.`);
    } catch {
      toast.error("PDF generation failed.");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow={t.pages.dashboardEyebrow}
        title="My Documents & Branded PDFs"
        subtitle="Download branded INR booking receipts, RERA disclosure summaries, and pricing packs straight from your workspace."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <DashboardNav />

        {localBookings.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-navy">
              My Booking Receipt PDFs ({localBookings.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {localBookings.map((b) => (
                <div
                  key={b.booking_ref}
                  className="bg-white rounded-3xl p-6 border border-gold/30 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-gold-dark font-semibold">
                      Booking Receipt · {b.status.replace(/_/g, " ")}
                    </div>
                    <h3 className="text-sm font-semibold text-navy mt-1 font-mono">
                      {b.booking_ref}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1">
                      {b.project_name} · {b.flat_number} · {formatIndianDate(b.created_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyKey === b.booking_ref}
                    onClick={async () => {
                      setBusyKey(b.booking_ref);
                      try {
                        await downloadBookingReceiptPdf(b);
                        toast.success(`Receipt ${b.booking_ref}.pdf downloaded.`);
                      } finally {
                        setBusyKey(null);
                      }
                    }}
                    className="h-9 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {busyKey === b.booking_ref ? "Generating..." : "Download Receipt PDF"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p) => (
            <div
              key={p.slug}
              className="bg-white rounded-3xl p-6 border border-navy/8 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-navy text-gold-light flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-gold-dark font-semibold">
                    RERA Disclosure Summary
                  </div>
                  <h3 className="text-sm font-semibold text-navy mt-0.5">{p.name}</h3>
                  <p className="text-[11px] text-[#64748B] mt-1">{p.rera_id}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busyKey === p.slug}
                  onClick={() => downloadProjectPdf(p.slug)}
                  className="flex-1 h-9 rounded-full bg-navy hover:bg-navy-soft text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  {busyKey === p.slug ? "Generating..." : t.pages.downloadPdf}
                </button>
                <Link
                  href={`/projects/${p.slug}`}
                  className="h-9 px-3 rounded-full border border-navy/15 text-xs font-semibold flex items-center justify-center text-navy"
                >
                  View
                </Link>
              </div>
            </div>
          ))}
          <div className="bg-white rounded-3xl p-6 border border-navy/8 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-navy text-gold-light flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-gold-dark font-semibold">
                  Floor Plan &amp; Pricing Pack
                </div>
                <h3 className="text-sm font-semibold text-navy mt-0.5">
                  SKYLINE 2D CAD &amp; Cost Sheet
                </h3>
                <p className="text-[11px] text-[#64748B] mt-1">1–4 BHK Suites · INR</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                href="/pricing"
                className="flex-1 h-9 rounded-full bg-navy text-white text-xs font-semibold flex items-center justify-center"
              >
                Open Cost Sheet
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
        </div>
      </section>
    </div>
  );
}
