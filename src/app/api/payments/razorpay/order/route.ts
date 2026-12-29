import crypto from "crypto";
import Razorpay from "razorpay";
import { NextRequest, NextResponse } from "next/server";
import { razorpayOrderSchema } from "@/lib/validation";
import { isRazorpayConfigured, isSupabaseConfigured } from "@/lib/supabase/env";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`rzp-order:${ip}`, 15, 60_000).allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = razorpayOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order request", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        status: "unavailable",
        error:
          "Razorpay API keys are not configured. Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local (test mode rzp_test_...) to create verified payment orders. SKYLINE never confirms bookings from frontend-only responses.",
      },
      { status: 503 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        status: "unavailable",
        error:
          "Supabase database credentials are required so Razorpay orders are strictly derived from authoritative booking records.",
      },
      { status: 503 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const admin = createAdminSupabaseClient();
  if (!supabase || !admin) {
    return NextResponse.json({ error: "Database service unavailable" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data: booking, error } = await supabase
    .from("bookings")
    .select(
      "id, booking_ref, token_amount, total_payable, amount_paid, status, reservation_expires_at, customer_name, customer_email, customer_phone"
    )
    .eq("booking_ref", parsed.data.bookingRef)
    .eq("user_id", user.id)
    .single();

  if (error || !booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (["cancelled", "expired", "refunded"].includes(String(booking.status))) {
    return NextResponse.json(
      { error: `Cannot accept payment for a ${booking.status} booking.` },
      { status: 409 }
    );
  }

  if (
    booking.status === "reserved" &&
    booking.reservation_expires_at &&
    new Date(String(booking.reservation_expires_at)).getTime() < Date.now()
  ) {
    return NextResponse.json(
      { error: "This reservation hold has expired. Please reserve the unit again if available." },
      { status: 409 }
    );
  }

  const remaining = Math.max(0, Number(booking.total_payable) - Number(booking.amount_paid));
  const authoritativeAmountInr =
    parsed.data.paymentType === "token"
      ? Math.min(remaining, Number(booking.token_amount))
      : parsed.data.paymentType === "down_payment"
        ? Math.min(remaining, Math.round(Number(booking.total_payable) * 0.1))
        : parsed.data.paymentType === "installment"
          ? Math.min(remaining, Math.round(Number(booking.total_payable) * 0.15))
          : remaining;

  if (authoritativeAmountInr <= 0) {
    return NextResponse.json({ error: "No payable balance remaining" }, { status: 400 });
  }

  const amountPaise = Math.round(authoritativeAmountInr * 100);
  const razorpay = new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

  const order = await razorpay.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: parsed.data.bookingRef.slice(0, 40),
    notes: {
      bookingRef: parsed.data.bookingRef,
      paymentType: parsed.data.paymentType,
      bookingId: String(booking.id),
    },
  });

  const receiptRef = `RCP-INIT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const isTestMode = !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!.startsWith("rzp_live_");

  // Persist authoritative pending payment row so /verify checks exact server-side amount
  await admin.from("booking_payments").insert({
    booking_id: booking.id,
    user_id: user.id,
    receipt_ref: receiptRef,
    payment_type: parsed.data.paymentType,
    amount_paise: amountPaise,
    currency: "INR",
    gateway: "razorpay",
    gateway_order_id: order.id,
    status: "created",
    idempotency_key: `order:${order.id}`,
    is_test_mode: isTestMode,
    metadata: { booking_ref: parsed.data.bookingRef },
  });

  return NextResponse.json({
    configured: true,
    isTestMode,
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    order: {
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
    },
    prefill: {
      name: String(booking.customer_name ?? ""),
      email: String(booking.customer_email ?? ""),
      contact: String(booking.customer_phone ?? ""),
    },
  });
}
