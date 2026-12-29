import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { indianPhoneSchema } from "@/lib/validation";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: indianPhoneSchema.optional().or(z.literal("")),
  city: z.string().trim().min(2).max(60).optional().or(z.literal("")),
  preferredLanguage: z.enum(["en", "gu", "hi"]).default("en"),
});

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      mode: "sandbox_draft",
      profile: {
        full_name: "",
        email: "",
        phone: "",
        city: "Ahmedabad",
        preferred_language: "en",
        role_code: "customer",
      },
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, email, phone, city, preferred_language, role_code, kyc_status")
    .eq("id", user.id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ mode: "supabase", profile: data });
}

export async function PATCH(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "sandbox_draft",
      profile: {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone || "",
        city: parsed.data.city || "",
        preferred_language: parsed.data.preferredLanguage,
      },
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  // Strictly update safe non-privileged fields ONLY (never role_code or builder_id)
  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      city: parsed.data.city || null,
      preferred_language: parsed.data.preferredLanguage,
    })
    .eq("id", user.id)
    .select("full_name, email, phone, city, preferred_language, role_code")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, mode: "supabase", profile: data });
}
