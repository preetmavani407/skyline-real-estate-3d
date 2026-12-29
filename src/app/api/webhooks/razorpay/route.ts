import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { sendTransactionalEmail } from "@/lib/email";
import { formatINR } from "@/lib/utils";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id: string;
        order_id: string;
        amount: number;
        currency?: string;
        error_description?: string;
        notes?: { bookingId?: string; paymentType?: string; bookingRef?: string };
      };
    };
    refund?: {
      entity?: {
        id: string;
        payment_id: string;
        amount: number;
      };
    };
  };
}

export async function POST(req: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  const eventId =
    req.headers.get("x-razorpay-event-id") ??
    crypto.createHash("sha256").update(rawBody).digest("hex");

  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");

  const valid =
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf);

  if (!valid) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  let payload: RazorpayWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Malformed webhook JSON" }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Supabase service role client unavailable" },
      { status: 503 }
    );
  }

  // Idempotent webhook storage
  const { error: insertErr } = await admin.from("payment_webhooks").insert({
    gateway: "razorpay",
    event_id: eventId,
    event_type: payload.event ?? "unknown",
    signature_verified: true,
    payload,
  });

  if (insertErr && insertErr.code === "23505") {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  let processingError: string | null = null;
  const isTestMode = !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.startsWith("rzp_live_");

  if (payload.event === "payment.captured") {
    const entity = payload.payload?.payment?.entity;
    const bookingId = entity?.notes?.bookingId ? Number(entity.notes.bookingId) : NaN;

    if (!entity || !Number.isFinite(bookingId) || entity.currency !== "INR" || entity.amount <= 0) {
      processingError = "Invalid payment.captured entity metadata or currency";
    } else {
      const { error: rpcErr } = await admin.rpc("confirm_booking_payment", {
        p_booking_id: bookingId,
        p_gateway_order_id: entity.order_id,
        p_gateway_payment_id: entity.id,
        p_gateway_signature: signature,
        p_amount_paise: entity.amount,
        p_payment_type: entity.notes?.paymentType ?? "token",
        p_idempotency_key: `webhook:${entity.id}`,
        p_is_test_mode: isTestMode,
      });
      if (rpcErr) {
        processingError = rpcErr.message;
      } else {
        const { data: bk } = await admin
          .from("bookings")
          .select("booking_ref, customer_email, customer_name")
          .eq("id", bookingId)
          .maybeSingle();
        if (bk?.customer_email) {
          const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
          await sendTransactionalEmail({
            to: String(bk.customer_email),
            subject: `Booking Confirmed — ${bk.booking_ref}`,
            heading: `Payment Captured (${formatINR(entity.amount / 100)})`,
            bodyLines: [
              `Dear ${bk.customer_name},`,
              `Razorpay confirmed your payment (${entity.id}) for booking ${bk.booking_ref}.`,
            ],
            ctaLabel: "Open Customer Dashboard",
            ctaUrl: `${appUrl}/booking-confirmation?ref=${encodeURIComponent(String(bk.booking_ref))}`,
          });
        }
      }
    }
  } else if (payload.event === "payment.failed") {
    const entity = payload.payload?.payment?.entity;
    if (entity?.order_id) {
      await admin
        .from("booking_payments")
        .update({
          status: "failed",
          gateway_payment_id: entity.id,
          failure_reason: entity.error_description ?? "Payment failed at gateway",
        })
        .eq("gateway_order_id", entity.order_id)
        .eq("status", "created");
    }
  } else if (payload.event === "refund.processed") {
    const refund = payload.payload?.refund?.entity;
    if (refund?.payment_id) {
      const { data: pmt } = await admin
        .from("booking_payments")
        .update({ status: "refunded" })
        .eq("gateway_payment_id", refund.payment_id)
        .select("booking_id")
        .maybeSingle();
      if (pmt?.booking_id) {
        await admin
          .from("bookings")
          .update({ status: "refunded", payment_status: "refunded" })
          .eq("id", pmt.booking_id);
      }
    }
  }

  await admin
    .from("payment_webhooks")
    .update({
      processed: processingError === null,
      error_message: processingError,
      processed_at: new Date().toISOString(),
    })
    .eq("event_id", eventId);

  return NextResponse.json(
    { ok: processingError === null, received: eventId, error: processingError ?? undefined },
    { status: processingError ? 500 : 200 }
  );
}
