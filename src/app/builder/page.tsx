"use client";

import { useState } from "react";
import Link from "next/link";
import { Box, CheckCircle2, ImagePlus, Upload } from "lucide-react";
import { toast } from "sonner";
import { PageHero, StatusBadge } from "@/components/shared/status-badge";
import { useApp } from "@/components/providers/app-providers";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { formatINR } from "@/lib/utils";

export default function BuilderDashboardPage() {
  const { t } = useApp();
  const { projects: allProjects, apartments: allApartments, builders: allBuilders, isLive } = useLiveCatalog();
  const [selectedBuilderId, setSelectedBuilderId] = useState<number | null>(null);
  const [uploading, setUploading] = useState<"models-3d" | "project-media" | "floor-plans" | null>(null);
  const [lastUpload, setLastUpload] = useState<{
    bucket: string;
    fileName: string;
    mode: string;
    publicUrl?: string;
  } | null>(null);
  const [progressOverrides, setProgressOverrides] = useState<Record<number, number>>({});

  const activeBuilderId =
    selectedBuilderId && allBuilders.some((b) => b.id === selectedBuilderId)
      ? selectedBuilderId
      : (allBuilders[0]?.id ?? 1);
  const builderProjects = allProjects.filter((p) => p.builder_id === activeBuilderId);
  const builderUnits = allApartments.filter((a) =>
    builderProjects.some((p) => p.id === a.project_id)
  );

  const handleUpload = async (
    bucket: "models-3d" | "project-media" | "floor-plans",
    file: File | undefined
  ) => {
    if (!file) return;
    setUploading(bucket);
    try {
      const fd = new FormData();
      fd.append("bucket", bucket);
      fd.append("projectSlug", builderProjects[0]?.slug ?? "general");
      fd.append("file", file);

      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok?: boolean;
        mode?: string;
        publicUrl?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        toast.error(json.error ?? "Upload failed validation.");
        return;
      }
      setLastUpload({
        bucket,
        fileName: file.name,
        mode: json.mode ?? "sandbox_draft",
        publicUrl: json.publicUrl,
      });
      toast.success(
        json.mode === "supabase"
          ? `Uploaded ${file.name} to Supabase Storage (${bucket}).`
          : `Validated ${file.name} for ${bucket} (configure Supabase to persist).`
      );
    } catch {
      toast.error("Upload request failed.");
    } finally {
      setUploading(null);
    }
  };

  const updateProgress = async (projectId: number, progress: number) => {
    setProgressOverrides((prev) => ({ ...prev, [projectId]: progress }));
    const res = await fetch("/api/admin/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: projectId, constructionProgress: progress }),
    });
    if (res.ok) {
      toast.success(`Construction progress updated to ${progress}%.`);
    } else {
      toast.error("Could not persist construction progress.");
    }
  };

  return (
    <div>
      <PageHero
        eyebrow={t.pages.builderEyebrow}
        title={t.pages.builderTitle}
        subtitle={t.pages.builderSubtitle}
      >
        <select aria-label="Select builder"
          value={activeBuilderId}
          onChange={(e) => setSelectedBuilderId(Number(e.target.value))}
          className="h-10 px-4 rounded-full bg-white/10 border border-gold/40 text-xs font-semibold text-white outline-none"
        >
          {allBuilders.map((b) => (
            <option key={b.id} value={b.id} className="bg-navy text-white">
              {b.name}
            </option>
          ))}
        </select>
      </PageHero>

      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-navy/8">
            <div className="font-display text-2xl font-semibold tabular-nums">{builderProjects.length}</div>
            <div className="text-xs text-[#64748B]">Owned Projects</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-navy/8">
            <div className="font-display text-2xl font-semibold tabular-nums">{builderUnits.length}</div>
            <div className="text-xs text-[#64748B]">Managed Units</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-navy/8">
            <div className="font-display text-2xl font-semibold text-emerald-700 tabular-nums">
              {builderUnits.filter((u) => u.status === "available").length}
            </div>
            <div className="text-xs text-[#64748B]">Available Inventory</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-navy/8">
            <div className="font-display text-2xl font-semibold text-gold-dark tabular-nums">
              {formatINR(
                builderUnits
                  .filter((u) => u.status === "booked" || u.status === "sold")
                  .reduce((s, u) => s + u.total_price, 0),
                true
              )}
            </div>
            <div className="text-xs text-[#64748B]">Booked/Sold Value</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            {builderProjects.map((p) => {
              const prog = progressOverrides[p.id] ?? p.construction_progress;
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-3xl p-6 border border-navy/8 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between">
                    <div className="flex items-center gap-4">
                      <img
                        src={p.hero_image_url}
                        alt={p.name}
                        className="w-24 h-20 rounded-2xl object-cover shrink-0"
                      />
                      <div>
                        <h3 className="font-display text-lg font-semibold text-navy">{p.name}</h3>
                        <p className="text-xs text-[#64748B]">
                          {p.locality}, {p.city} · RERA {p.rera_id}
                        </p>
                        <p className="text-xs font-semibold text-gold-dark mt-1 tabular-nums">
                          {p.available_apartments} / {p.total_apartments} Available · {prog}% Built
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/explorer-3d?project=${p.slug}`}
                        className="h-9 px-4 rounded-full bg-navy text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Box className="w-3.5 h-3.5" /> 3D View
                      </Link>
                      <Link
                        href={`/projects/${p.slug}`}
                        className="h-9 px-4 rounded-full border border-navy/15 text-xs font-semibold inline-flex items-center"
                      >
                        Dossier
                      </Link>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 pt-3 border-t border-navy/8 text-xs">
                    <span className="text-[#64748B] shrink-0">Construction %</span>
                    <input aria-label="Construction progress"
                      type="range"
                      min={0}
                      max={100}
                      value={prog}
                      onChange={(e) =>
                        setProgressOverrides((prev) => ({
                          ...prev,
                          [p.id]: Number(e.target.value),
                        }))
                      }
                      onMouseUp={(e) =>
                        updateProgress(p.id, Number((e.target as HTMLInputElement).value))
                      }
                      onTouchEnd={(e) =>
                        updateProgress(p.id, Number((e.target as HTMLInputElement).value))
                      }
                      className="flex-1 accent-gold"
                    />
                    <span className="font-bold tabular-nums w-10 text-right">{prog}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 bg-navy text-white rounded-3xl p-6 border border-gold/25 space-y-4 h-fit">
            <h3 className="font-display text-lg font-semibold">Supabase Storage Uploads</h3>
            <p className="text-xs text-white/65">
              Validated server-side via `POST /api/admin/upload` (file type, MIME &amp; size limits enforced).
            </p>

            <label className="block p-5 rounded-2xl border border-dashed border-gold/60 bg-white/5 text-center text-xs cursor-pointer hover:bg-white/10">
              <Upload className="w-5 h-5 mx-auto mb-1.5 text-gold-light" />
              {uploading === "models-3d" ? "Uploading GLB..." : "Upload 3D Model (.glb / .gltf, ≤50MB)"}
              <input aria-label="Input field"
                type="file"
                accept=".glb,.gltf"
                className="hidden"
                onChange={(e) => handleUpload("models-3d", e.target.files?.[0])}
              />
            </label>

            <label className="block p-5 rounded-2xl border border-dashed border-white/25 bg-white/5 text-center text-xs cursor-pointer hover:bg-white/10">
              <ImagePlus className="w-5 h-5 mx-auto mb-1.5 text-gold-light" />
              {uploading === "project-media" ? "Uploading Media..." : "Upload Photos / Videos (≤15MB)"}
              <input aria-label="Input field"
                type="file"
                accept="image/jpeg,image/png,image/webp,video/mp4"
                className="hidden"
                onChange={(e) => handleUpload("project-media", e.target.files?.[0])}
              />
            </label>

            <label className="block p-5 rounded-2xl border border-dashed border-white/25 bg-white/5 text-center text-xs cursor-pointer hover:bg-white/10">
              <Upload className="w-5 h-5 mx-auto mb-1.5 text-gold-light" />
              {uploading === "floor-plans" ? "Uploading CAD..." : "Upload 2D Floor Plan (PDF/PNG/SVG)"}
              <input aria-label="Input field"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.svg"
                className="hidden"
                onChange={(e) => handleUpload("floor-plans", e.target.files?.[0])}
              />
            </label>

            {lastUpload && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-[11px] text-emerald-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">{lastUpload.fileName}</div>
                  <div className="opacity-80">
                    Bucket: {lastUpload.bucket} · {lastUpload.mode === "supabase" ? "Saved live" : isLive ? "Validation ready" : "Validated (sample mode)"}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>

        <div className="bg-white rounded-3xl border border-navy/8 overflow-x-auto">
          <div className="p-5 border-b border-navy/8">
            <h3 className="font-display text-lg font-semibold text-navy">
              Tower Unit Inventory
            </h3>
          </div>
          <table className="w-full text-left text-xs min-w-162.5">
            <thead className="bg-alabaster text-[#64748B] uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">BHK</th>
                <th className="py-3 px-4">Carpet</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/6">
              {builderUnits.slice(0, 16).map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-bold tabular-nums">{u.flat_number}</td>
                  <td className="py-3 px-4">{u.project_name}</td>
                  <td className="py-3 px-4">{u.bhk} BHK</td>
                  <td className="py-3 px-4 tabular-nums">{u.carpet_area_sqft} sf</td>
                  <td className="py-3 px-4 font-semibold tabular-nums">{formatINR(u.total_price, true)}</td>
                  <td className="py-3 px-4"><StatusBadge status={u.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
