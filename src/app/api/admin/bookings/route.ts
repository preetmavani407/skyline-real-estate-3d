import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const resolveCancelSchema = z.object({
  bookingId: z.number().int().positive(),
  approve: z.boolean(),
  note: z.string().trim().max(400).optional(),
});

const SAMPLE_BOOKINGS = [
  {
    id: 101,
    booking_ref: "SKY-20261224-A9F21C",
    customer_name: "Harshvardhan Desai",
    customer_email: "harsh.desai@example.com",
    flat_number: "A-802",
    project_name: "SKYLINE RESIDENCY",
    token_amount: 200000,
    amount_paid: 200000,
    status: "cancellation_requested",
    payment_status: "partially_paid",
    created_at: "2026-12-24T10:15:00Z",
  },
  {
    id: 102,
    booking_ref: "SKY-20261226-B4D11E",
    customer_name: "Neha Singhania",
    customer_email: "neha.s@example.com",
    flat_number: "C-1201",
    project_name: "SKYLINE CELESTIA",
    token_amount: 500000,
    amount_paid: 500000,
    status: "confirmed",
    payment_status: "partially_paid",
    created_at: "2026-12-26T14:40:00Z",
  },
  {
    id: 103,
    booking_ref: "SKY-20261228-F7E09A",
    customer_name: "Devangi Shah",
    customer_email: "devangi.shah@example.com",
    flat_number: "A-401",
    project_name: "SKYLINE AURELIA",
    token_amount: 150000,
    amount_paid: 0,
    status: "reserved",
    payment_status: "pending",
    created_at: "2026-12-28T09:05:00Z",
  },
];

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      data: SAMPLE_BOOKINGS,
      mode: "sample",
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("role_code")
    .eq("id", user.id)
    .single();
  if (!profile || !["super_admin", "admin"].includes(profile.role_code)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, booking_ref, customer_name, customer_email, token_amount, amount_paid, status, payment_status, created_at, apartments(flat_number), projects(name)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const mapped = (data ?? []).map((r: Record<string, unknown>) => ({
    id: Number(r.id),
    booking_ref: String(r.booking_ref),
    customer_name: String(r.customer_name),
    customer_email: String(r.customer_email),
    flat_number: String((r.apartments as { flat_number?: string } | null)?.flat_number ?? "-"),
    project_name: String((r.projects as { name?: string } | null)?.name ?? "-"),
    token_amount: Number(r.token_amount),
    amount_paid: Number(r.amount_paid),
    status: String(r.status),
    payment_status: String(r.payment_status),
    created_at: String(r.created_at),
  }));

  return NextResponse.json({ data: mapped, mode: "supabase" });
}

export async function PATCH(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = resolveCancelSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cancellation decision payload" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "sandbox_draft",
      bookingId: parsed.data.bookingId,
      status: parsed.data.approve ? "cancelled" : "confirmed",
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { data, error } = await supabase.rpc("resolve_booking_cancellation", {
    p_booking_id: parsed.data.bookingId,
    p_approve: parsed.data.approve,
    p_note: parsed.data.note ?? null,
  });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: error.code === "42501" ? 403 : 400 }
    );
  }
  return NextResponse.json({ ok: true, mode: "supabase", result: data });
}
