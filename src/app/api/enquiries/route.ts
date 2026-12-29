import { NextRequest, NextResponse } from "next/server";
import { enquirySchema, newsletterSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimitAsync } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!(await checkRateLimitAsync(`enquiry:${ip}`, 20, 60)).allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.type === "newsletter") {
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { error } = await supabase.from("newsletter_subscribers").insert({
          email: parsed.data.email,
          preferred_language: parsed.data.preferredLanguage,
        });
        if (error && error.code !== "23505") {
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
      }
    }
    return NextResponse.json({ ok: true, subscribed: true });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("enquiries").insert({
        project_id: parsed.data.projectId ?? null,
        apartment_id: parsed.data.apartmentId ?? null,
        full_name: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        source: parsed.data.source,
        message: parsed.data.message || null,
        preferred_language: parsed.data.preferredLanguage,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }
  }

  return NextResponse.json(
    {
      ok: true,
      mode: isSupabaseConfigured() ? "supabase" : "sandbox_draft",
      reference: `ENQ-${Date.now().toString().slice(-6)}`,
    },
    { status: 201 }
  );
}
