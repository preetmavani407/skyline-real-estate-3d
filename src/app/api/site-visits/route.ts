import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { siteVisitSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendTransactionalEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/utils";
import { SEED_PROJECTS } from "@/lib/data/seed";

const patchVisitSchema = z.object({
  id: z.union([z.number().int().positive(), z.string().min(1)]),
  action: z.enum(["cancel", "reschedule"]),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  visitSlot: z
    .enum(["10:00 AM", "11:30 AM", "01:00 PM", "03:00 PM", "04:30 PM", "06:00 PM"])
    .optional(),
});

const localSlots = new Set<string>();

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ data: [], mode: "sandbox_draft" });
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
    .from("site_visits")
    .select("id, project_id, visit_date, visit_slot, status, customer_name, customer_phone, message, created_at, projects(name, city)")
    .order("visit_date", { ascending: true })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ data: data ?? [], mode: "supabase" });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`visit:${ip}`, 12, 60_000).allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = siteVisitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const todayStr = new Date().toISOString().slice(0, 10);
  if (input.visitDate < todayStr) {
    return NextResponse.json(
      { error: "Please select today or a future date for your site visit." },
      { status: 400 }
    );
  }

  const slotKey = `${input.projectId}:${input.visitDate}:${input.visitSlot}`;
  const projectName =
    SEED_PROJECTS.find((p) => p.id === input.projectId)?.name ?? "SKYLINE Residence";

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data: conflict } = await supabase
        .from("site_visits")
        .select("id")
        .eq("project_id", input.projectId)
        .eq("visit_date", input.visitDate)
        .eq("visit_slot", input.visitSlot)
        .in("status", ["scheduled", "rescheduled"])
        .maybeSingle();

      if (conflict) {
        return NextResponse.json(
          { error: "That time slot is already booked. Please choose another slot." },
          { status: 409 }
        );
      }

      const { data, error } = await supabase
        .from("site_visits")
        .insert({
          user_id: user?.id ?? null,
          project_id: input.projectId,
          customer_name: input.customerName,
          customer_phone: input.customerPhone,
          customer_email: input.customerEmail,
          visit_date: input.visitDate,
          visit_slot: input.visitSlot,
          message: input.message || null,
          status: "scheduled",
        })
        .select("id, visit_date, visit_slot, status")
        .single();

      if (error) {
        return NextResponse.json(
          { error: error.message },
          { status: error.code === "23505" ? 409 : 400 }
        );
      }

      await sendTransactionalEmail({
        to: input.customerEmail,
        subject: `Site Visit Confirmed — ${projectName}`,
        heading: `Private Viewing Confirmed`,
        bodyLines: [
          `Dear ${input.customerName},`,
          `Your site visit to ${projectName} is confirmed for ${input.visitDate} at ${input.visitSlot}.`,
          `Our regional SKYLINE advisor will reach out on ${input.customerPhone} prior to arrival.`,
        ],
      });

      return NextResponse.json({ ok: true, mode: "supabase", visit: data }, { status: 201 });
    }
  }

  if (localSlots.has(slotKey)) {
    return NextResponse.json(
      { error: "That slot is already reserved in this session. Select another time." },
      { status: 409 }
    );
  }
  localSlots.add(slotKey);

  return NextResponse.json(
    {
      ok: true,
      mode: "sandbox_draft",
      notice: "Appointment validated (configure Supabase for persistent DB scheduling & reminders).",
      visit: {
        id: `SV-${Date.now().toString().slice(-6)}`,
        projectId: input.projectId,
        project_name: projectName,
        customer_name: input.customerName,
        visit_date: input.visitDate,
        visit_slot: input.visitSlot,
        status: "scheduled",
      },
    },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = patchVisitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "sandbox_draft",
      id: parsed.data.id,
      status: parsed.data.action === "cancel" ? "cancelled" : "rescheduled",
      visit_date: parsed.data.visitDate,
      visit_slot: parsed.data.visitSlot,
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

  const updatePayload =
    parsed.data.action === "cancel"
      ? { status: "cancelled" }
      : {
          status: "rescheduled",
          ...(parsed.data.visitDate ? { visit_date: parsed.data.visitDate } : {}),
          ...(parsed.data.visitSlot ? { visit_slot: parsed.data.visitSlot } : {}),
        };

  const { data, error } = await supabase
    .from("site_visits")
    .update(updatePayload)
    .eq("id", Number(parsed.data.id))
    .select("id, visit_date, visit_slot, status")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Appointment not found or not permitted" },
      { status: error?.code === "23505" ? 409 : 404 }
    );
  }
  return NextResponse.json({ ok: true, mode: "supabase", visit: data });
}
