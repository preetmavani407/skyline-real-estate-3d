import crypto from "crypto";
import Razorpay from "razorpay";
import { NextRequest, NextResponse } from "next/server";
import { razorpayVerifySchema } from "@/lib/validation";
import { isRazorpayConfigured } from "@/lib/supabase/env";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendTransactionalEmail } from "@/lib/email";
import { formatINR } from "@/lib/utils";

export async function POST(req: NextRequest) {
  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      { error: "Razorpay credentials not configured on server" },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = razorpayVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid verification payload", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const {
    bookingRef,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    paymentType,
  } = parsed.data;

  // Constant-time HMAC SHA-256 signature verification
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(razorpay_signature, "utf8");
  if (
    expectedBuf.length !== actualBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, actualBuf)
  ) {
    return NextResponse.json(
      { error: "Payment signature verification failed. Booking NOT confirmed." },
      { status: 400 }
    );
  }

  const serverSupabase = await createServerSupabaseClient();
  const adminSupabase = createAdminSupabaseClient();

  if (!serverSupabase || !adminSupabase) {
    return NextResponse.json(
      {
        error:
          "Signature valid, but Supabase service role credentials are missing. Booking confirmation requires database verification.",
      },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await serverSupabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data: booking } = await adminSupabase
    .from("bookings")
    .select("id, user_id, booking_ref, customer_name, customer_email, token_amount")
    .eq("booking_ref", bookingRef)
    .single();

  if (!booking || booking.user_id !== user.id) {
    return NextResponse.json({ error: "Booking ownership mismatch" }, { status: 403 });
  }

  // Derive authoritative amount_paise from the server-created pending payment record
  const { data: pendingPayment } = await adminSupabase
    .from("booking_payments")
    .select("id, amount_paise, payment_type, booking_id")
    .eq("gateway_order_id", razorpay_order_id)
    .eq("booking_id", booking.id)
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();

  let verifiedAmountPaise: number;
  let verifiedPaymentType = paymentType;

  if (pendingPayment) {
    verifiedAmountPaise = Number(pendingPayment.amount_paise);
    verifiedPaymentType = pendingPayment.payment_type as typeof paymentType;
  } else {
    // Secondary authoritative check directly with Razorpay Orders API
    const razorpay = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
    const order = await razorpay.orders.fetch(razorpay_order_id);
    if (order.currency !== "INR" || order.receipt !== bookingRef.slice(0, 40)) {
      return NextResponse.json(
        { error: "Order metadata mismatch with booking reference" },
        { status: 400 }
      );
    }
    verifiedAmountPaise = Number(order.amount);
  }

  const { data: confirmResult, error: rpcError } = await adminSupabase.rpc(
    "confirm_booking_payment",
    {
      p_booking_id: booking.id,
      p_gateway_order_id: razorpay_order_id,
      p_gateway_payment_id: razorpay_payment_id,
      p_gateway_signature: razorpay_signature,
      p_amount_paise: verifiedAmountPaise,
      p_payment_type: verifiedPaymentType,
      p_idempotency_key: `${razorpay_order_id}:${razorpay_payment_id}`,
      p_is_test_mode: !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!.startsWith("rzp_live_"),
    }
  );

  if (rpcError) {
    return NextResponse.json({ error: rpcError.message }, { status: 500 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  await sendTransactionalEmail({
    to: String(booking.customer_email),
    subject: `Booking Confirmed — ${booking.booking_ref}`,
    heading: `Payment Verified for ${booking.booking_ref}`,
    bodyLines: [
      `Dear ${booking.customer_name},`,
      `Your ${verifiedPaymentType.replace("_", " ")} payment of ${formatINR(verifiedAmountPaise / 100)} has been cryptographically verified.`,
      `Razorpay Payment ID: ${razorpay_payment_id}`,
    ],
    ctaLabel: "View Confirmation & Receipt",
    ctaUrl: `${appUrl}/booking-confirmation?ref=${encodeURIComponent(booking.booking_ref)}`,
  });

  return NextResponse.json({ ok: true, verified: true, result: confirmResult });
}
