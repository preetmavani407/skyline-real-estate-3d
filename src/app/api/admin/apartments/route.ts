import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const bulkUpdateSchema = z.object({
  apartmentIds: z.array(z.number().int().positive()).min(1).max(100),
  status: z.enum(["available", "reserved", "booked", "sold"]).optional(),
  basePrice: z.number().int().positive().optional(),
  priceAdjustPercent: z.number().min(-30).max(50).optional(),
});

export async function PATCH(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = bulkUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (!parsed.data.status && !parsed.data.basePrice && parsed.data.priceAdjustPercent === undefined) {
    return NextResponse.json(
      { error: "Provide at least one change: status, basePrice, or priceAdjustPercent." },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "sandbox_draft",
      updatedCount: parsed.data.apartmentIds.length,
      notice:
        "Supabase is not configured. Changes apply to this browser preview only and are not written to a database.",
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role_code, builder_id")
    .eq("id", user.id)
    .single();

  if (!profile || !["super_admin", "admin", "builder"].includes(profile.role_code)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const patch: Record<string, unknown> = {};
  if (parsed.data.status) {
    patch.status = parsed.data.status;
    if (parsed.data.status === "available") {
      patch.reserved_by = null;
      patch.reserved_until = null;
    }
  }
  if (parsed.data.basePrice) {
    patch.base_price = parsed.data.basePrice;
  }

  let updatedCount = 0;

  if (Object.keys(patch).length > 0) {
    // RLS strictly guarantees builders can only modify their own project inventory
    const { data, error } = await supabase
      .from("apartments")
      .update(patch)
      .in("id", parsed.data.apartmentIds)
      .select("id");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    updatedCount = data?.length ?? 0;
  }

  if (parsed.data.priceAdjustPercent !== undefined && parsed.data.priceAdjustPercent !== 0) {
    const multiplier = 1 + parsed.data.priceAdjustPercent / 100;
    const { data: currentRows } = await supabase
      .from("apartments")
      .select("id, base_price")
      .in("id", parsed.data.apartmentIds);

    for (const row of currentRows ?? []) {
      const nextBase = Math.max(100000, Math.round(Number(row.base_price) * multiplier));
      const { error } = await supabase
        .from("apartments")
        .update({ base_price: nextBase })
        .eq("id", row.id);
      if (!error) updatedCount++;
    }
  }

  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "apartments.bulk_updated",
    entity_type: "apartment",
    entity_id: parsed.data.apartmentIds.slice(0, 10).join(","),
    new_values: parsed.data,
  });

  return NextResponse.json({
    ok: true,
    mode: "supabase",
    updatedCount,
  });
}
