import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let reason = "Customer requested cancellation";
  try {
    const body = await req.json();
    if (typeof body?.reason === "string" && body.reason.trim()) {
      reason = body.reason.trim().slice(0, 500);
    }
  } catch {
    // default reason
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "sandbox_draft",
      bookingId: id,
      status: "cancellation_requested",
      reason,
      notice: "Connect Supabase to persist cancellation workflows server-side.",
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("bookings")
    .update({ status: "cancellation_requested", cancellation_reason: reason })
    .eq("booking_ref", id)
    .eq("user_id", user.id)
    .select("booking_ref, status")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Booking not found or not cancellable" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, mode: "supabase", booking: data });
}
