import crypto from "crypto";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const BUCKET_RULES: Record<
  string,
  { maxBytes: number; allowedExts: string[]; allowedMimes: string[] }
> = {
  "models-3d": {
    maxBytes: 50 * 1024 * 1024, // 50 MB
    allowedExts: [".glb", ".gltf"],
    allowedMimes: [
      "model/gltf-binary",
      "model/gltf+json",
      "application/octet-stream",
      "application/json",
    ],
  },
  "project-media": {
    maxBytes: 15 * 1024 * 1024, // 15 MB
    allowedExts: [".jpg", ".jpeg", ".png", ".webp", ".mp4"],
    allowedMimes: ["image/jpeg", "image/png", "image/webp", "video/mp4"],
  },
  "floor-plans": {
    maxBytes: 15 * 1024 * 1024,
    allowedExts: [".png", ".jpg", ".jpeg", ".svg", ".pdf"],
    allowedMimes: ["image/png", "image/jpeg", "image/svg+xml", "application/pdf"],
  },
};

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data upload" }, { status: 400 });
  }

  const file = formData.get("file");
  const bucket = String(formData.get("bucket") ?? "project-media");
  const projectSlugRaw = String(formData.get("projectSlug") ?? "general");
  const projectSlug = projectSlugRaw.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 48) || "general";

  const rules = BUCKET_RULES[bucket];
  if (!rules) {
    return NextResponse.json(
      { error: "Unsupported bucket. Allowed: models-3d, project-media, floor-plans." },
      { status: 400 }
    );
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file field" }, { status: 400 });
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!rules.allowedExts.includes(ext)) {
    return NextResponse.json(
      { error: `Invalid file type "${ext}". Allowed: ${rules.allowedExts.join(", ")}` },
      { status: 400 }
    );
  }

  if (file.type && !rules.allowedMimes.includes(file.type)) {
    return NextResponse.json(
      { error: `Disallowed MIME type "${file.type}".` },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > rules.maxBytes) {
    return NextResponse.json(
      { error: `File size must be under ${Math.round(rules.maxBytes / (1024 * 1024))} MB.` },
      { status: 400 }
    );
  }

  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const storagePath = `${projectSlug}/${safeName}`;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "sandbox_draft",
      bucket,
      storagePath,
      fileName: file.name,
      sizeBytes: file.size,
      notice:
        "File passed type & size validation. Configure Supabase Storage credentials in .env.local to persist the uploaded object.",
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Storage service unavailable" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role_code")
    .eq("id", user.id)
    .single();

  if (!profile || !["super_admin", "admin", "builder"].includes(profile.role_code)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: file.type || "application/octet-stream",
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 400 });
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(storagePath);

  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "storage.uploaded",
    entity_type: bucket,
    entity_id: storagePath,
    new_values: { fileName: file.name, sizeBytes: file.size, projectSlug },
  });

  return NextResponse.json({
    ok: true,
    mode: "supabase",
    bucket,
    storagePath,
    publicUrl,
  });
}
