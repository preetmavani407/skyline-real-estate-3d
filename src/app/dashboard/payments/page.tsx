"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { useApp } from "@/components/providers/app-providers";
import { formatIndianDate, formatINR } from "@/lib/utils";

export default function MyPaymentsPage() {
  const { localBookings } = useApp();

  return (
    <div>
      <PageHero
        eyebrow="Customer Workspace"
        title="My Payments & Receipts"
        subtitle="Track token settlements, down payments, construction-linked installments, GST receipts, and refund requests."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <DashboardNav />

        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-700" />
          All payments are reconciled exclusively via server-verified Razorpay signatures and idempotent webhooks. SKYLINE never stores card or bank secrets.
        </div>

        <div className="bg-white rounded-3xl border border-navy/8 overflow-x-auto">
          <table className="w-full text-left text-xs min-w-170">
            <thead className="bg-alabaster text-[#64748B] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-5">Booking Ref</th>
                <th className="py-3.5 px-5">Residence</th>
                <th className="py-3.5 px-5">Date</th>
                <th className="py-3.5 px-5">Token Amount</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/6">
              {localBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#64748B]">
                    No payment transactions yet.
                  </td>
                </tr>
              ) : (
                localBookings.map((b) => (
                  <tr key={b.booking_ref}>
                    <td className="py-3.5 px-5 font-semibold tabular-nums">{b.booking_ref}</td>
                    <td className="py-3.5 px-5">{b.project_name} · {b.flat_number}</td>
                    <td className="py-3.5 px-5">{formatIndianDate(b.created_at)}</td>
                    <td className="py-3.5 px-5 font-semibold tabular-nums">{formatINR(b.token_amount)}</td>
                    <td className="py-3.5 px-5 capitalize">{b.payment_status}</td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        href={`/payment?booking=${encodeURIComponent(b.booking_ref)}`}
                        className="text-gold-dark font-semibold hover:underline"
                      >
                        Checkout →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
