"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Box } from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { STATUS_CONFIG, formatINR } from "@/lib/utils";

function FloorsContent() {
  const sp = useSearchParams();
  const { projects, towers: allTowers, apartments } = useLiveCatalog();
  const [projectSlug, setProjectSlug] = useState(
    sp.get("project") ?? "skyline-residency"
  );
  const towers = useMemo(
    () => allTowers.filter((t) => t.project_slug === projectSlug),
    [allTowers, projectSlug]
  );
  const [towerCode, setTowerCode] = useState(sp.get("tower") ?? towers[0]?.code ?? "A");
  const activeTower = towers.find((t) => t.code === towerCode) ?? towers[0];

  const floors = useMemo(() => {
    const units = apartments.filter(
      (a) => a.project_slug === projectSlug && a.tower_code === activeTower?.code
    );
    const maxF = activeTower?.total_floors ?? 15;
    return Array.from({ length: maxF }, (_, i) => maxF - i).map((f) => ({
      floorNum: f,
      units: units
        .filter((u) => u.floor_number === f)
        .sort((a, b) => a.unit_slot - b.unit_slot),
    }));
  }, [apartments, projectSlug, activeTower]);

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="bg-white rounded-3xl p-5 border border-navy/8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select aria-label="Select project"
            value={projectSlug}
            onChange={(e) => {
              const slug = e.target.value;
              setProjectSlug(slug);
              const first = allTowers.find((t) => t.project_slug === slug);
              if (first) setTowerCode(first.code);
            }}
            className="h-10 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm font-semibold outline-none"
          >
            {projects.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} ({p.city})
              </option>
            ))}
          </select>
          <div className="flex gap-1.5">
            {towers.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTowerCode(t.code)}
                className={`h-10 px-4 rounded-xl text-xs font-semibold transition-colors ${
                  activeTower?.code === t.code
                    ? "bg-navy text-gold-light"
                    : "bg-alabaster text-navy border border-navy/10"
                }`}
              >
                Tower {t.code}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {(["available", "reserved", "booked", "sold"] as const).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5 font-medium">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: STATUS_CONFIG[s].colorHex }}
              />
              {STATUS_CONFIG[s].label === "Temporarily Reserved"
                ? "Reserved"
                : STATUS_CONFIG[s].label}
            </span>
          ))}
        </div>
      </div>

      {/* Vertical Elevation Matrix */}
      <div className="bg-navy rounded-3xl p-4 sm:p-6 border border-gold/25 space-y-2.5 overflow-x-auto">
        {floors.map(({ floorNum, units }) => (
          <div
            key={floorNum}
            className="flex items-center gap-3 min-w-170 p-2.5 rounded-2xl bg-white/4 border border-white/10 hover:border-gold/45 transition-colors"
          >
            <div className="w-28 shrink-0 pl-2">
              <div className="font-display text-sm font-semibold text-gold-light tabular-nums">
                Floor {String(floorNum).padStart(2, "0")}
              </div>
              <Link
                href={`/explorer-3d?project=${projectSlug}&tower=${activeTower?.code}&floor=${floorNum}`}
                className="text-[10px] text-white/60 hover:text-gold-light inline-flex items-center gap-1"
              >
                <Box className="w-3 h-3" /> Cutaway 3D
              </Link>
            </div>
            <div className="grid grid-cols-4 gap-2.5 flex-1">
              {units.map((u) => {
                const hex = STATUS_CONFIG[u.status].colorHex;
                return (
                  <Link
                    key={u.id}
                    href={`/flats/${u.id}`}
                    className="p-3 rounded-xl border transition-transform hover:scale-[1.02] text-white"
                    style={{
                      borderColor: hex,
                      backgroundColor: `${hex}28`,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold tabular-nums">{u.flat_number}</span>
                      <span className="text-[10px] uppercase opacity-90">{u.bhk} BHK</span>
                    </div>
                    <div className="text-[11px] text-white/80 mt-1 tabular-nums">
                      {u.carpet_area_sqft} sf · {formatINR(u.total_price, true)}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FloorsPage() {
  return (
    <div>
      <PageHero
        eyebrow="Step 3 · Elevation Matrix"
        title="Floor Selection"
        subtitle="Scan every floor stack vertically with real-time availability colors, or jump directly into Floor Cutaway 3D mode."
      />
      <Suspense fallback={<div className="p-16 text-center text-sm">Loading elevation matrix…</div>}>
        <FloorsContent />
      </Suspense>
    </div>
  );
}
