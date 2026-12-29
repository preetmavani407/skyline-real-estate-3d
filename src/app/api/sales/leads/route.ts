import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { indianPhoneSchema } from "@/lib/validation";

const createLeadSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: indianPhoneSchema,
  city: z.string().trim().min(2).max(60).default("Ahmedabad"),
  interest: z.string().trim().min(2).max(120).default("3 BHK Residence"),
  budgetMax: z.number().int().positive().default(20000000),
  preferredBhk: z.number().int().min(1).max(5).default(3),
  notes: z.string().trim().max(500).optional(),
});

const patchLeadSchema = z.object({
  id: z.number().int().positive(),
  stage: z
    .enum(["new", "contacted", "site_visit_done", "negotiation", "booked", "lost"])
    .optional(),
  assignedRepId: z.number().int().positive().nullable().optional(),
  notes: z.string().trim().max(500).optional(),
});

async function requireSalesAuth() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: NextResponse.json({ error: "Database unavailable" }, { status: 503 }) };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "Authentication required" }, { status: 401 }) };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role_code")
    .eq("id", user.id)
    .single();
  if (!profile || !["super_admin", "admin", "sales_manager", "sales_rep"].includes(profile.role_code)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { supabase, user };
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ data: [], mode: "sample" });
  }
  const auth = await requireSalesAuth();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.supabase
    .from("leads")
    .select("id, full_name, email, phone, budget_max, preferred_bhk, stage, score, notes, assigned_rep_id, created_at, projects(name, city), sales_representatives(full_name)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data: data ?? [], mode: "supabase" });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = createLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: true,
        mode: "sandbox_draft",
        lead: {
          id: Date.now(),
          name: parsed.data.fullName,
          email: parsed.data.email,
          phone: parsed.data.phone,
          city: parsed.data.city,
          interest: parsed.data.interest,
          stage: "new",
          rep: "Aarav Mehta",
          value: parsed.data.budgetMax,
        },
      },
      { status: 201 }
    );
  }

  const auth = await requireSalesAuth();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.supabase
    .from("leads")
    .insert({
      full_name: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      budget_max: parsed.data.budgetMax,
      preferred_bhk: parsed.data.preferredBhk,
      notes: parsed.data.notes ?? parsed.data.interest,
      stage: "new",
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, mode: "supabase", lead: data }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = patchLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "sandbox_draft", updated: parsed.data });
  }

  const auth = await requireSalesAuth();
  if ("error" in auth) return auth.error;

  const patch: Record<string, unknown> = {};
  if (parsed.data.stage) patch.stage = parsed.data.stage;
  if (parsed.data.assignedRepId !== undefined) patch.assigned_rep_id = parsed.data.assignedRepId;
  if (parsed.data.notes !== undefined) patch.notes = parsed.data.notes;

  const { data, error } = await auth.supabase
    .from("leads")
    .update(patch)
    .eq("id", parsed.data.id)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Lead not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, mode: "supabase", lead: data });
}
