import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { reserveBookingSchema } from "@/lib/validation";
import { getApartmentByIdSync } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendTransactionalEmail } from "@/lib/email";
import { checkRateLimitAsync } from "@/lib/rate-limit";
import { formatINR } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rl = await checkRateLimitAsync(`reserve:${ip}`, 15, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reservation attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = reserveBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;

  // LIVE SUPABASE ATOMIC TRANSACTION PATH
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase client unavailable" },
        { status: 503 }
      );
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to reserve an apartment.", code: "AUTH_REQUIRED" },
        { status: 401 }
      );
    }

    const { data, error } = await supabase.rpc("reserve_apartment", {
      p_apartment_id: input.apartmentId,
      p_payment_plan: input.paymentPlan,
      p_customer_name: input.customerName,
      p_customer_email: input.customerEmail,
      p_customer_phone: input.customerPhone,
      p_co_applicant_name: input.coApplicantName || null,
      p_address: input.address || null,
      p_hold_minutes: 30,
    });

    if (error) {
      const status = error.code === "23505" ? 409 : error.code === "42501" ? 401 : 400;
      return NextResponse.json({ error: error.message }, { status });
    }

    const bk = data as { booking_ref?: string; token_amount?: number; reservation_expires_at?: string } | null;
    if (bk?.booking_ref) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      await sendTransactionalEmail({
        to: input.customerEmail,
        subject: `Apartment Reserved — ${bk.booking_ref}`,
        heading: `30-Minute Hold Active (${bk.booking_ref})`,
        bodyLines: [
          `Dear ${input.customerName},`,
          `Your selected apartment has been reserved atomically. Complete the refundable token payment of ${formatINR(Number(bk.token_amount ?? 100000))} before the hold expires.`,
        ],
        ctaLabel: "Complete Razorpay Payment",
        ctaUrl: `${appUrl}/payment?booking=${encodeURIComponent(bk.booking_ref)}`,
      });
    }

    return NextResponse.json({ ok: true, mode: "supabase", booking: data }, { status: 201 });
  }

  // SANDBOX DRAFT PATH (explicitly labeled when Supabase env vars are not configured)
  const apt = getApartmentByIdSync(input.apartmentId);
  if (!apt) {
    return NextResponse.json({ error: "Apartment not found" }, { status: 404 });
  }
  if (apt.status !== "available") {
    return NextResponse.json(
      { error: `Apartment ${apt.flat_number} is currently ${apt.status} and cannot be reserved.` },
      { status: 409 }
    );
  }

  const now = new Date();
  const expires = new Date(now.getTime() + 30 * 60 * 1000);
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");
  const bookingRef = `SKY-${ymd}-${rand}`;
  const gst = Math.round(apt.total_price * 0.05);
  const stampDuty = Math.round(apt.total_price * 0.049);

  return NextResponse.json(
    {
      ok: true,
      mode: "sandbox_draft",
      notice:
        "Supabase is not configured in .env.local. This reservation is saved as a local preview draft only and does not lock database inventory.",
      booking: {
        id: `draft-${bookingRef}`,
        booking_ref: bookingRef,
        project_name: apt.project_name,
        project_slug: apt.project_slug,
        tower_name: apt.tower_name,
        flat_number: apt.flat_number,
        apartment_id: apt.id,
        bhk: apt.bhk,
        carpet_area_sqft: apt.carpet_area_sqft,
        customer_name: input.customerName,
        customer_email: input.customerEmail,
        customer_phone: input.customerPhone,
        co_applicant_name: input.coApplicantName || undefined,
        payment_plan: input.paymentPlan,
        unit_price: apt.total_price,
        token_amount: apt.booking_token_amount,
        gst_amount: gst,
        stamp_duty_amount: stampDuty,
        total_payable: apt.total_price + gst + stampDuty,
        amount_paid: 0,
        status: "reserved",
        payment_status: "pending",
        reservation_expires_at: expires.toISOString(),
        created_at: now.toISOString(),
        is_local_draft: true,
      },
    },
    { status: 201 }
  );
}
