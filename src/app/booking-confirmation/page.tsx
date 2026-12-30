"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Download, Printer, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/shared/status-badge";
import { useApp } from "@/components/providers/app-providers";
import { downloadBookingReceiptPdf } from "@/lib/pdf-generator";
import { formatIndianDate, formatINR } from "@/lib/utils";

function ConfirmationContent() {
  const sp = useSearchParams();
  const ref = sp.get("ref") ?? "";
  const { localBookings, updateLocalBooking, t } = useApp();
  const booking = localBookings.find((b) => b.booking_ref === ref) ?? localBookings[0];
  const [cancelling, setCancelling] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  const handleDownloadPdf = async () => {
    if (!booking) return;
    setPdfBusy(true);
    try {
      await downloadBookingReceiptPdf(booking);
      toast.success("Branded Booking Receipt PDF downloaded.");
    } catch {
      toast.error("Failed to generate PDF receipt.");
    } finally {
      setPdfBusy(false);
    }
  };

  const requestCancellation = async () => {
    if (!booking) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/bookings/${booking.booking_ref}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Customer requested cancellation via portal" }),
      });
      if (res.ok) {
        updateLocalBooking(booking.booking_ref, { status: "cancellation_requested" });
        toast.success("Cancellation request submitted.");
      }
    } finally {
      setCancelling(false);
    }
  };

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="font-display text-xl font-semibold text-navy">
          No booking reference selected.
        </p>
        <Link href="/dashboard/bookings" className="mt-4 inline-flex h-10 px-6 rounded-full bg-navy text-white text-xs font-semibold items-center">
          Open My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white rounded-3xl border border-navy/10 p-8 shadow-sm space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-navy/8 pb-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
                {booking.is_local_draft ? "Reservation Preview Draft (Pending Payment)" : "Official Booking Record"}
              </p>
              <h2 className="font-display text-2xl font-semibold text-navy tabular-nums">
                {booking.booking_ref}
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Issued on {formatIndianDate(booking.created_at)}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold capitalize">
            {booking.status.replace("_", " ")}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-2xl bg-alabaster">
            <div className="text-[10px] uppercase tracking-wider text-[#64748B]">Applicant</div>
            <div className="font-semibold text-navy mt-1">{booking.customer_name}</div>
            <div className="text-xs text-[#64748B] mt-0.5">{booking.customer_email}</div>
            <div className="text-xs text-[#64748B]">{booking.customer_phone}</div>
          </div>
          <div className="p-4 rounded-2xl bg-alabaster">
            <div className="text-[10px] uppercase tracking-wider text-[#64748B]">Residence</div>
            <div className="font-semibold text-navy mt-1">{booking.project_name}</div>
            <div className="text-xs text-[#64748B] mt-0.5">{booking.tower_name} · Unit {booking.flat_number}</div>
            <div className="text-xs text-[#64748B]">{booking.bhk} BHK · {booking.carpet_area_sqft} sq.ft Carpet</div>
          </div>
        </div>

        <div className="space-y-2 text-sm border-t border-navy/8 pt-5">
          <div className="flex justify-between">
            <span className="text-[#64748B]">Unit Value</span>
            <span className="tabular-nums font-medium">{formatINR(booking.unit_price)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">Est. GST (5%)</span>
            <span className="tabular-nums">{formatINR(booking.gst_amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">Est. Stamp Duty (~4.9%)</span>
            <span className="tabular-nums">{formatINR(booking.stamp_duty_amount)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-navy/10 font-semibold">
            <span>Token Due / Payable</span>
            <span className="tabular-nums text-gold-dark">{formatINR(booking.token_amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">Payment Status</span>
            <span className="font-semibold capitalize">{booking.payment_status.replace("_", " ")}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-4 border-t border-navy/8 no-print">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={pdfBusy}
            className="h-10 px-5 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> {pdfBusy ? "Generating..." : t.pages.downloadPdf}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-10 px-5 rounded-full bg-navy text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Print Confirmation
          </button>
          <Link
            href="/dashboard/bookings"
            className="h-10 px-5 rounded-full border border-navy/15 text-navy text-xs font-semibold inline-flex items-center"
          >
            Go to Customer Dashboard
          </Link>
          {booking.status !== "cancellation_requested" && (
            <button
              type="button"
              onClick={requestCancellation}
              disabled={cancelling}
              className="h-10 px-5 rounded-full border border-rose-200 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-rose-50"
            >
              <XCircle className="w-4 h-4" /> Request Cancellation
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookingConfirmationPage() {
  return (
    <div>
      <PageHero
        eyebrow="Step 13 · Confirmation Dossier"
        title="Booking Confirmation"
        subtitle="Download or print your official reservation reference, payment status, and unit breakdown."
      />
      <Suspense fallback={<div className="p-16 text-center text-sm">Loading confirmation…</div>}>
        <ConfirmationContent />
      </Suspense>
    </div>
  );
}
