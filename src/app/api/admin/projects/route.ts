import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProjects } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createProjectSchema = z.object({
  builderId: z.number().int().positive().default(1),
  name: z.string().trim().min(3).max(120),
  city: z.string().trim().min(2).max(60),
  locality: z.string().trim().min(2).max(80).default("Prime Corridor"),
  state: z.string().trim().min(2).max(60).default("Gujarat"),
  address: z.string().trim().min(4).max(240).default("SG Highway"),
  startingPrice: z.number().int().positive().default(12000000),
  maxPrice: z.number().int().positive().default(32000000),
  totalTowers: z.number().int().min(1).max(20).default(2),
  totalFloors: z.number().int().min(1).max(100).default(15),
  possessionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default("2028-12-31"),
  reraId: z.string().trim().min(4).max(80),
  description: z.string().trim().min(10).max(1000).default("Signature luxury residential landmark by SKYLINE."),
  glbModelUrl: z.string().trim().url().optional().or(z.literal("")),
  heroImageUrl: z.string().trim().default("/images/hero-skyline.jpg"),
});

const patchProjectSchema = z.object({
  id: z.number().int().positive(),
  constructionProgress: z.number().int().min(0).max(100).optional(),
  status: z
    .enum(["pre_launch", "under_construction", "nearing_possession", "ready_to_move"])
    .optional(),
  glbModelUrl: z.string().trim().optional(),
  startingPrice: z.number().int().positive().optional(),
});

async function requireManagerRole() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: NextResponse.json({ error: "Database unavailable" }, { status: 503 }) };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "Authentication required" }, { status: 401 }) };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role_code, builder_id")
    .eq("id", user.id)
    .single();
  if (!profile || !["super_admin", "admin", "builder"].includes(profile.role_code)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { supabase, user, profile };
}

export async function GET() {
  const result = await getProjects();
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const slug =
    parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") +
    "-" +
    Date.now().toString().slice(-4);

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: true,
        mode: "sandbox_draft",
        project: {
          id: Date.now(),
          slug,
          name: parsed.data.name,
          city: parsed.data.city,
          locality: parsed.data.locality,
          rera_id: parsed.data.reraId,
          starting_price: parsed.data.startingPrice,
          glb_model_url: parsed.data.glbModelUrl || undefined,
          construction_progress: 10,
        },
        notice: "Project validated locally (connect Supabase to persist permanently).",
      },
      { status: 201 }
    );
  }

  const auth = await requireManagerRole();
  if ("error" in auth) return auth.error;

  const builderId =
    auth.profile.role_code === "builder" && auth.profile.builder_id
      ? Number(auth.profile.builder_id)
      : parsed.data.builderId;

  const { data, error } = await auth.supabase
    .from("projects")
    .insert({
      builder_id: builderId,
      slug,
      name: parsed.data.name,
      description: parsed.data.description,
      city: parsed.data.city,
      locality: parsed.data.locality,
      state: parsed.data.state,
      address: parsed.data.address,
      latitude: 23.0225,
      longitude: 72.5714,
      starting_price: parsed.data.startingPrice,
      max_price: Math.max(parsed.data.startingPrice, parsed.data.maxPrice),
      total_towers: parsed.data.totalTowers,
      total_floors: parsed.data.totalFloors,
      possession_date: parsed.data.possessionDate,
      rera_id: parsed.data.reraId,
      hero_image_url: parsed.data.heroImageUrl,
      glb_model_url: parsed.data.glbModelUrl || null,
      construction_progress: 5,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    action: "project.created",
    entity_type: "project",
    entity_id: String(data.id),
    new_values: { name: data.name, city: data.city, rera_id: data.rera_id },
  });

  return NextResponse.json({ ok: true, mode: "supabase", project: data }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = patchProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "sandbox_draft", updated: parsed.data });
  }

  const auth = await requireManagerRole();
  if ("error" in auth) return auth.error;

  const patch: Record<string, unknown> = {};
  if (parsed.data.constructionProgress !== undefined)
    patch.construction_progress = parsed.data.constructionProgress;
  if (parsed.data.status) patch.status = parsed.data.status;
  if (parsed.data.glbModelUrl !== undefined)
    patch.glb_model_url = parsed.data.glbModelUrl || null;
  if (parsed.data.startingPrice) patch.starting_price = parsed.data.startingPrice;

  const { data, error } = await auth.supabase
    .from("projects")
    .update(patch)
    .eq("id", parsed.data.id)
    .select("id, name, status, construction_progress, glb_model_url")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Project not found or not owned by builder" },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, mode: "supabase", project: data });
}

export async function DELETE(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid project id required" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "sandbox_draft", deletedId: id });
  }

  const auth = await requireManagerRole();
  if ("error" in auth) return auth.error;

  const { error } = await auth.supabase.from("projects").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true, mode: "supabase", deletedId: id });
}
