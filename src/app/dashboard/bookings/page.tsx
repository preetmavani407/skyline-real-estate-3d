"use client";

import Link from "next/link";
import { PageHero } from "@/components/shared/status-badge";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { useApp } from "@/components/providers/app-providers";
import { formatIndianDate, formatINR } from "@/lib/utils";

export default function MyBookingsPage() {
  const { localBookings } = useApp();

  return (
    <div>
      <PageHero
        eyebrow="Customer Workspace"
        title="My Bookings"
        subtitle="Manage active unit reservations, confirmed bookings, receipts, and cancellation requests."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <DashboardNav />
        {localBookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-navy/8">
            <h2 className="font-display text-xl font-semibold text-navy">
              No Bookings Recorded Yet
            </h2>
            <p className="text-sm text-[#64748B] mt-2">
              Browse available flats and lock your unit using our 14-step booking console.
            </p>
            <Link
              href="/booking"
              className="mt-5 inline-flex h-10 px-6 rounded-full bg-gold text-navy text-xs font-bold items-center"
            >
              Book an Apartment
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {localBookings.map((b) => (
              <div
                key={b.booking_ref}
                className="bg-white rounded-3xl p-6 border border-navy/8 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg font-semibold tabular-nums text-navy">
                      {b.booking_ref}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold capitalize">
                      {b.status.replace("_", " ")}
                    </span>
                    {b.is_local_draft && (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                        Local Draft
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#4A5568]">
                    {b.project_name} · {b.tower_name} · Unit {b.flat_number} ({b.bhk} BHK)
                  </p>
                  <p className="text-xs text-[#64748B] tabular-nums">
                    Booked on {formatIndianDate(b.created_at)} · Unit Value {formatINR(b.unit_price)} · Token {formatINR(b.token_amount)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/payment?booking=${encodeURIComponent(b.booking_ref)}`}
                    className="h-9 px-4 rounded-full bg-gold text-navy text-xs font-semibold inline-flex items-center"
                  >
                    Pay Token
                  </Link>
                  <Link
                    href={`/booking-confirmation?ref=${encodeURIComponent(b.booking_ref)}`}
                    className="h-9 px-4 rounded-full bg-navy text-white text-xs font-semibold inline-flex items-center"
                  >
                    Confirmation Doc
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
