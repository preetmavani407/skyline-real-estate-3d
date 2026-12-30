"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Grid, List } from "lucide-react";
import { PageHero, StatusBadge } from "@/components/shared/status-badge";
import { ApartmentCard } from "@/components/shared/apartment-card";
import { useApp } from "@/components/providers/app-providers";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { cn, formatINR } from "@/lib/utils";

function FlatsContent() {
  const sp = useSearchParams();
  const { projects, apartments } = useLiveCatalog();
  const [project, setProject] = useState(sp.get("project") ?? "all");
  const [bhk, setBhk] = useState(sp.get("bhk") ?? "all");
  const [status, setStatus] = useState("all");
  const [facing, setFacing] = useState("all");
  const [minFloor, setMinFloor] = useState(1);
  const [minArea, setMinArea] = useState(0);
  const [maxPrice, setMaxPrice] = useState(150000000);
  const [view, setView] = useState<"grid" | "table">("grid");

  const filtered = useMemo(
    () =>
      apartments.filter((a) => {
        if (project !== "all" && a.project_slug !== project) return false;
        if (bhk !== "all" && a.bhk !== Number(bhk)) return false;
        if (status !== "all" && a.status !== status) return false;
        if (facing !== "all" && a.facing !== facing) return false;
        if (a.floor_number < minFloor) return false;
        if (a.carpet_area_sqft < minArea) return false;
        if (a.total_price > maxPrice) return false;
        return true;
      }),
    [apartments, project, bhk, status, facing, minFloor, minArea, maxPrice]
  );

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Sidebar Filters */}
      <aside className="lg:col-span-3 space-y-5 bg-white rounded-3xl p-6 border border-navy/8 h-fit lg:sticky lg:top-24">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-navy">
            Filter Apartments
          </h2>
          <button
            type="button"
            onClick={() => {
              setProject("all");
              setBhk("all");
              setStatus("all");
              setFacing("all");
              setMinFloor(1);
              setMinArea(0);
              setMaxPrice(150000000);
            }}
            className="text-xs font-semibold text-gold-dark hover:underline"
          >
            Reset
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#4A5568]">Project</label>
          <select aria-label="Select project"
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-alabaster border border-navy/10 text-xs outline-none"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} ({p.city})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#4A5568]">Configuration</label>
          <div className="grid grid-cols-5 gap-1.5">
            {["all", "1", "2", "3", "4"].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setBhk(v)}
                className={cn(
                  "h-9 rounded-lg text-xs font-semibold border transition-colors",
                  bhk === v
                    ? "bg-navy text-gold-light border-navy"
                    : "bg-alabaster text-navy border-navy/10"
                )}
              >
                {v === "all" ? "All" : `${v}B`}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#4A5568]">Availability</label>
          <select aria-label="Select status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-alabaster border border-navy/10 text-xs outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="available">Available (Green)</option>
            <option value="reserved">Reserved (Orange)</option>
            <option value="booked">Booked (Red)</option>
            <option value="sold">Sold (Grey)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#4A5568]">Vastu Facing</label>
          <select aria-label="Select Vastu facing direction"
            value={facing}
            onChange={(e) => setFacing(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-alabaster border border-navy/10 text-xs outline-none"
          >
            <option value="all">Any Direction</option>
            {["East", "North-East", "North", "West", "South-East", "North-West"].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-[#4A5568]">Max Price</span>
            <span className="font-semibold text-gold-dark tabular-nums">
              {formatINR(maxPrice, true)}
            </span>
          </div>
          <input aria-label="Maximum price"
            type="range"
            min={6000000}
            max={150000000}
            step={2000000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-gold"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-[#4A5568]">Min Floor</span>
            <span className="font-semibold tabular-nums">Floor {minFloor}+</span>
          </div>
          <input aria-label="Minimum floor"
            type="range"
            min={1}
            max={18}
            value={minFloor}
            onChange={(e) => setMinFloor(Number(e.target.value))}
            className="w-full accent-gold"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-[#4A5568]">Min Carpet Area</span>
            <span className="font-semibold tabular-nums">{minArea} sq.ft</span>
          </div>
          <input aria-label="Minimum carpet area"
            type="range"
            min={0}
            max={3000}
            step={100}
            value={minArea}
            onChange={(e) => setMinArea(Number(e.target.value))}
            className="w-full accent-gold"
          />
        </div>
      </aside>

      {/* Results */}
      <div className="lg:col-span-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#4A5568]">
            <strong className="text-navy tabular-nums">{filtered.length}</strong> apartments match
          </p>
          <div className="flex items-center gap-1 bg-white p-1 rounded-full border border-navy/10">
            <button
              type="button"
              onClick={() => setView("grid")}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1",
                view === "grid" ? "bg-navy text-white" : "text-[#4A5568]"
              )}
            >
              <Grid className="w-3.5 h-3.5" /> Grid
            </button>
            <button
              type="button"
              onClick={() => setView("table")}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1",
                view === "table" ? "bg-navy text-white" : "text-[#4A5568]"
              )}
            >
              <List className="w-3.5 h-3.5" /> Table
            </button>
          </div>
        </div>

        {view === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.slice(0, 36).map((apt) => (
              <ApartmentCard key={apt.id} apartment={apt} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-navy/8 overflow-x-auto">
            <table className="w-full text-left text-xs min-w-190">
              <thead className="bg-alabaster text-[#64748B] uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Flat</th>
                  <th className="py-3.5 px-4">Project</th>
                  <th className="py-3.5 px-4">Floor</th>
                  <th className="py-3.5 px-4">BHK</th>
                  <th className="py-3.5 px-4">Carpet</th>
                  <th className="py-3.5 px-4">Facing</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/6">
                {filtered.slice(0, 50).map((a) => (
                  <tr key={a.id} className="hover:bg-alabaster/70">
                    <td className="py-3 px-4 font-bold text-navy tabular-nums">{a.flat_number}</td>
                    <td className="py-3 px-4">{a.project_name}</td>
                    <td className="py-3 px-4 tabular-nums">F{a.floor_number}</td>
                    <td className="py-3 px-4">{a.bhk} BHK</td>
                    <td className="py-3 px-4 tabular-nums">{a.carpet_area_sqft} sf</td>
                    <td className="py-3 px-4">{a.facing}</td>
                    <td className="py-3 px-4 font-semibold tabular-nums">{formatINR(a.total_price, true)}</td>
                    <td className="py-3 px-4"><StatusBadge status={a.status} /></td>
                    <td className="py-3 px-4 text-right">
                      <Link href={`/flats/${a.id}`} className="text-gold-dark font-semibold hover:underline">
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function FlatsPage() {
  const { t } = useApp();
  return (
    <div>
      <PageHero
        eyebrow={t.pages.flatsEyebrow}
        title={t.pages.flatsTitle}
        subtitle={t.pages.flatsSubtitle}
      />
      <Suspense fallback={<div className="p-16 text-center text-sm">Loading flats…</div>}>
        <FlatsContent />
      </Suspense>
    </div>
  );
}
