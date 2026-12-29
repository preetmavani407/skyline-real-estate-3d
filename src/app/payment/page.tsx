"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, Clock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/shared/status-badge";
import { useApp } from "@/components/providers/app-providers";
import { formatINR } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpaySdk(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function PaymentContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const bookingRef = sp.get("booking") ?? "";
  const { localBookings, updateLocalBooking } = useApp();
  const booking = localBookings.find((b) => b.booking_ref === bookingRef) ?? localBookings[0];

  const [paymentType, setPaymentType] = useState<
    "token" | "down_payment" | "installment" | "full_payment"
  >("token");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(1800);

  useEffect(() => {
    if (!booking?.reservation_expires_at) return;
    const tick = () => {
      const diff = Math.max(
        0,
        Math.floor((new Date(booking.reservation_expires_at).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(diff);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [booking?.reservation_expires_at]);

  const amountDue = booking
    ? paymentType === "token"
      ? booking.token_amount
      : paymentType === "down_payment"
        ? Math.round(booking.total_payable * 0.1)
        : paymentType === "installment"
          ? Math.round(booking.total_payable * 0.15)
          : booking.total_payable
    : 100000;

  const initiateOrder = async () => {
    if (!booking) {
      toast.error("Create a booking reservation first.");
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking.id,
          bookingRef: booking.booking_ref,
          paymentType,
        }),
      });
      const json = (await res.json()) as {
        configured?: boolean;
        keyId?: string;
        isTestMode?: boolean;
        error?: string;
        order?: { id: string; amount: number; currency: string };
        prefill?: { name?: string; email?: string; contact?: string };
      };

      if (!res.ok || json.configured === false || !json.order || !json.keyId) {
        setStatusMsg(
          json.error ??
            "Razorpay test credentials are not configured yet. No payment was captured or falsely confirmed."
        );
        return;
      }

      const sdkLoaded = await loadRazorpaySdk();
      if (!sdkLoaded || !window.Razorpay) {
        setStatusMsg(
          `Order ${json.order.id} created, but Razorpay Checkout SDK could not load. Check network access.`
        );
        return;
      }

      const rzp = new window.Razorpay({
        key: json.keyId,
        amount: json.order.amount,
        currency: json.order.currency,
        name: "SKYLINE Residences",
        description: `${paymentType.replace("_", " ").toUpperCase()} — ${booking.booking_ref}`,
        order_id: json.order.id,
        prefill: json.prefill ?? {
          name: booking.customer_name,
          email: booking.customer_email,
          contact: booking.customer_phone,
        },
        theme: { color: "#0B1324" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setStatusMsg("Verifying payment signature securely on server...");
          const verifyRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              bookingId: booking.id,
              bookingRef: booking.booking_ref,
              paymentType,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const verifyJson = (await verifyRes.json()) as {
            ok?: boolean;
            error?: string;
          };
          if (!verifyRes.ok || !verifyJson.ok) {
            setStatusMsg(verifyJson.error ?? "Server signature verification failed. Booking NOT confirmed.");
            toast.error("Payment verification failed.");
            return;
          }
          updateLocalBooking(booking.booking_ref, {
            status: "confirmed",
            payment_status: paymentType === "full_payment" ? "paid" : "partially_paid",
            amount_paid: booking.amount_paid + json.order!.amount / 100,
          });
          toast.success("Payment verified! Booking confirmed.");
          router.push(`/booking-confirmation?ref=${encodeURIComponent(booking.booking_ref)}`);
        },
      });

      rzp.on("payment.failed", (evt) => {
        setStatusMsg(
          `Payment failed: ${evt.error?.description ?? "Cancelled or declined by bank."}`
        );
        toast.error("Payment failed.");
      });

      rzp.open();
      setStatusMsg(
        `Razorpay ${json.isTestMode ? "TEST" : "LIVE"} Checkout opened for order ${json.order.id} (${formatINR(
          json.order.amount / 100
        )}).`
      );
    } catch {
      setStatusMsg("Unable to contact payment server.");
    } finally {
      setLoading(false);
    }
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      {!booking ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-navy/8">
          <h2 className="font-display text-2xl font-semibold text-navy">
            No Active Reservation Found
          </h2>
          <p className="text-sm text-[#64748B] mt-2">
            Start by selecting an available residence in the booking workflow.
          </p>
          <Link
            href="/booking"
            className="mt-5 inline-flex h-11 px-7 rounded-full bg-gold text-navy text-xs font-bold items-center"
          >
            Start Booking
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-navy text-white rounded-3xl p-6 border border-gold/25 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
                Reservation Hold Active
              </p>
              <h2 className="font-display text-2xl font-semibold tabular-nums mt-0.5">
                {booking.booking_ref} · {booking.flat_number}
              </h2>
              <p className="text-xs text-white/70 mt-0.5">
                {booking.project_name} · {booking.tower_name}
              </p>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-300 flex items-center gap-2 text-sm font-bold tabular-nums">
              <Clock className="w-4 h-4" />
              {mm}:{ss} remaining
            </div>
          </div>

          <div className="bg-white rounded-3xl p-7 border border-navy/8 space-y-6">
            <h3 className="font-display text-xl font-semibold text-navy">
              Select Payment Tranche (Razorpay INR)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: "token" as const, label: "Booking Token", amount: booking.token_amount },
                { id: "down_payment" as const, label: "Down Payment (10%)", amount: Math.round(booking.total_payable * 0.1) },
                { id: "installment" as const, label: "CLP Installment (15%)", amount: Math.round(booking.total_payable * 0.15) },
                { id: "full_payment" as const, label: "Full Settlement", amount: booking.total_payable },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentType(opt.id)}
                  className={`p-4 rounded-2xl border text-left transition-colors ${
                    paymentType === opt.id
                      ? "border-gold bg-gold/10"
                      : "border-navy/10 hover:border-gold/40"
                  }`}
                >
                  <div className="text-xs font-semibold text-[#64748B]">{opt.label}</div>
                  <div className="font-display text-lg font-semibold text-navy tabular-nums mt-0.5">
                    {formatINR(opt.amount)}
                  </div>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-alabaster text-xs text-[#4A5568] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <p>
                <strong>Zero Client Trust:</strong> Orders are created exclusively on the server using Razorpay secret keys. Confirmations happen ONLY after HMAC SHA-256 signature verification (`/api/payments/razorpay/verify`) or verified webhook delivery (`/api/webhooks/razorpay`). Card/UPI details are never stored on SKYLINE servers.
              </p>
            </div>

            <button
              type="button"
              onClick={initiateOrder}
              disabled={loading}
              className="w-full h-12 rounded-full bg-gold hover:bg-gold-light text-navy text-sm font-bold transition-colors disabled:opacity-60"
            >
              {loading
                ? "Creating Verified Server Order..."
                : `Pay ${formatINR(amountDue)} via Razorpay`}
            </button>

            {statusMsg && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>{statusMsg}</p>
              </div>
            )}

            <div className="flex flex-wrap justify-between items-center gap-3 pt-4 border-t border-navy/8 text-xs">
              <Link
                href={`/booking-confirmation?ref=${encodeURIComponent(booking.booking_ref)}`}
                className="font-semibold text-gold-dark hover:underline"
              >
                View Reservation Summary / Receipt →
              </Link>
              <Link href="/dashboard/bookings" className="text-[#64748B] hover:text-navy">
                Manage in My Bookings
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function PaymentPage() {
  return (
    <div>
      <PageHero
        eyebrow="Step 11 · Razorpay Gateway"
        title="Secure Payment Checkout"
        subtitle="Server-side order creation, HMAC SHA-256 signature validation, and idempotent payment tracking in INR (₹)."
      />
      <Suspense fallback={<div className="p-16 text-center text-sm">Loading payment console…</div>}>
        <PaymentContent />
      </Suspense>
    </div>
  );
}
