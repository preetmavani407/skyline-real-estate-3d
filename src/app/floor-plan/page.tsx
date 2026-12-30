"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Box, Calendar, Download, Minus, Plus, Printer } from "lucide-react";
import { PageHero, StatusBadge } from "@/components/shared/status-badge";
import { useApp } from "@/components/providers/app-providers";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { formatINR } from "@/lib/utils";
import type { Apartment } from "@/types/database";

const FACING_DEGREES: Record<Apartment["facing"], number> = {
  North: 0,
  "North-East": 45,
  East: 90,
  "South-East": 135,
  South: 180,
  "South-West": 225,
  West: 270,
  "North-West": 315,
};

function BlueprintSvg({
  unit,
  showFurniture,
  showDims,
}: {
  unit: Apartment;
  showFurniture: boolean;
  showDims: boolean;
}) {
  const bhk = Math.max(1, Math.min(4, unit.bhk));
  const facingDeg = FACING_DEGREES[unit.facing] ?? 0;

  return (
    <svg
      viewBox="0 0 820 540"
      className="w-195 max-w-full bg-white rounded-xl border border-navy/15"
    >
      <defs>
        <pattern id="cad-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="820" height="540" fill="url(#cad-grid)" />

      {/* Outer Footprint */}
      <rect
        x="52"
        y="46"
        width="716"
        height="360"
        fill="#FFFFFF"
        stroke="#0B1324"
        strokeWidth="7"
      />

      {/* 1 BHK Layout */}
      {bhk === 1 && (
        <>
          <rect x="52" y="46" width="250" height="170" fill="#F8FAFC" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="70" y="64" width="210" height="32" fill="#CBD5E1" rx="3" />}
          <text x="177" y="132" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1324">MODULAR KITCHEN</text>
          {showDims && <text x="177" y="152" textAnchor="middle" fontSize="10" fill="#64748B">10&apos;0&quot; × 8&apos;6&quot;</text>}

          <rect x="302" y="46" width="146" height="170" fill="#EFF6FF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="326" y="68" width="98" height="36" fill="#BFDBFE" rx="4" />}
          <text x="375" y="132" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1324">BATHROOM</text>
          {showDims && <text x="375" y="152" textAnchor="middle" fontSize="10" fill="#64748B">7&apos;6&quot; × 5&apos;6&quot;</text>}

          <rect x="448" y="46" width="320" height="360" fill="#FBF7EF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && (
            <>
              <rect x="530" y="96" width="156" height="170" fill="#E8DFCE" stroke="#9E7F47" rx="5" />
              <rect x="710" y="106" width="42" height="180" fill="#CBD5E1" rx="3" />
            </>
          )}
          <text x="608" y="182" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0B1324">BEDROOM SUITE</text>
          {showDims && <text x="608" y="202" textAnchor="middle" fontSize="10" fill="#64748B">12&apos;6&quot; × 11&apos;0&quot;</text>}

          <rect x="52" y="216" width="396" height="190" fill="#FFFFFF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && (
            <>
              <rect x="92" y="256" width="170" height="46" fill="#EFEAE1" stroke="#64748B" rx="5" />
              <rect x="128" y="318" width="98" height="42" fill="#DFC491" opacity="0.55" rx="4" />
            </>
          )}
          <text x="250" y="244" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1324">LIVING &amp; DINING</text>
          {showDims && <text x="250" y="388" textAnchor="middle" fontSize="10" fill="#64748B">15&apos;6&quot; × 11&apos;6&quot;</text>}
        </>
      )}

      {/* 2 BHK Layout */}
      {bhk === 2 && (
        <>
          <rect x="52" y="46" width="210" height="155" fill="#F8FAFC" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="68" y="64" width="178" height="30" fill="#CBD5E1" rx="3" />}
          <text x="157" y="128" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1324">KITCHEN &amp; UTILITY</text>
          {showDims && <text x="157" y="148" textAnchor="middle" fontSize="10" fill="#64748B">11&apos;0&quot; × 8&apos;6&quot;</text>}

          <rect x="262" y="46" width="140" height="155" fill="#EFF6FF" stroke="#0B1324" strokeWidth="3" />
          <text x="332" y="122" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1324">2 × BATH</text>
          {showDims && <text x="332" y="142" textAnchor="middle" fontSize="10" fill="#64748B">8&apos;0&quot; × 5&apos;6&quot;</text>}

          <rect x="402" y="46" width="366" height="186" fill="#FBF7EF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="515" y="74" width="140" height="126" fill="#E8DFCE" stroke="#9E7F47" rx="5" />}
          <text x="585" y="140" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1324">MASTER BEDROOM</text>
          {showDims && <text x="585" y="216" textAnchor="middle" fontSize="10" fill="#64748B">13&apos;6&quot; × 11&apos;6&quot;</text>}

          <rect x="52" y="201" width="350" height="205" fill="#FFFFFF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && (
            <>
              <rect x="88" y="248" width="166" height="44" fill="#EFEAE1" stroke="#64748B" rx="5" />
              <rect x="122" y="308" width="102" height="42" fill="#DFC491" opacity="0.55" rx="4" />
            </>
          )}
          <text x="227" y="232" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1324">LIVING &amp; DINING</text>
          {showDims && <text x="227" y="384" textAnchor="middle" fontSize="10" fill="#64748B">17&apos;6&quot; × 12&apos;0&quot;</text>}

          <rect x="402" y="232" width="366" height="174" fill="#F8F5EF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="525" y="264" width="124" height="106" fill="#E2E8F0" stroke="#64748B" rx="4" />}
          <text x="585" y="322" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1324">BEDROOM 2</text>
          {showDims && <text x="585" y="390" textAnchor="middle" fontSize="10" fill="#64748B">12&apos;0&quot; × 10&apos;6&quot;</text>}
        </>
      )}

      {/* 3 BHK Layout */}
      {bhk === 3 && (
        <>
          <rect x="52" y="46" width="210" height="150" fill="#F8FAFC" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && (
            <>
              <rect x="68" y="62" width="178" height="30" fill="#CBD5E1" rx="3" />
              <rect x="96" y="122" width="122" height="42" fill="#E2E8F0" stroke="#64748B" rx="3" />
            </>
          )}
          <text x="157" y="112" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1324">MODULAR KITCHEN</text>
          {showDims && <text x="157" y="182" textAnchor="middle" fontSize="10" fill="#64748B">12&apos;0&quot; × 10&apos;0&quot;</text>}

          <rect x="262" y="46" width="142" height="150" fill="#EFF6FF" stroke="#0B1324" strokeWidth="3" />
          <text x="333" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1324">BATH / UTILITY</text>
          {showDims && <text x="333" y="138" textAnchor="middle" fontSize="10" fill="#64748B">9&apos;0&quot; × 6&apos;6&quot;</text>}

          <rect x="404" y="46" width="184" height="186" fill="#F8F5EF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="442" y="76" width="108" height="110" fill="#E2E8F0" stroke="#64748B" rx="4" />}
          <text x="496" y="134" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1324">BEDROOM 2</text>
          {showDims && <text x="496" y="216" textAnchor="middle" fontSize="10" fill="#64748B">12&apos;0&quot; × 11&apos;0&quot;</text>}

          <rect x="588" y="46" width="180" height="186" fill="#FBF7EF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="622" y="76" width="112" height="116" fill="#E8DFCE" stroke="#9E7F47" rx="5" />}
          <text x="678" y="134" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1324">MASTER SUITE</text>
          {showDims && <text x="678" y="216" textAnchor="middle" fontSize="10" fill="#64748B">14&apos;0&quot; × 12&apos;0&quot;</text>}

          <rect x="52" y="196" width="352" height="210" fill="#FFFFFF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && (
            <>
              <rect x="86" y="246" width="166" height="44" fill="#EFEAE1" stroke="#64748B" rx="5" />
              <rect x="116" y="308" width="106" height="44" fill="#DFC491" opacity="0.55" rx="4" />
            </>
          )}
          <text x="228" y="228" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1324">LIVING &amp; DINING</text>
          {showDims && <text x="228" y="388" textAnchor="middle" fontSize="10" fill="#64748B">19&apos;0&quot; × 13&apos;0&quot;</text>}

          <rect x="404" y="232" width="364" height="174" fill="#F8F5EF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="524" y="264" width="124" height="106" fill="#E2E8F0" stroke="#64748B" rx="4" />}
          <text x="586" y="322" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1324">BEDROOM 3 / STUDY</text>
          {showDims && <text x="586" y="390" textAnchor="middle" fontSize="10" fill="#64748B">11&apos;6&quot; × 11&apos;0&quot;</text>}
        </>
      )}

      {/* 4 BHK Sky Villa Layout */}
      {bhk === 4 && (
        <>
          <rect x="52" y="46" width="186" height="162" fill="#F8FAFC" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="66" y="64" width="156" height="30" fill="#CBD5E1" rx="3" />}
          <text x="145" y="130" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1324">SHOW KITCHEN</text>
          {showDims && <text x="145" y="190" textAnchor="middle" fontSize="10" fill="#64748B">14&apos;0&quot; × 11&apos;0&quot;</text>}

          <rect x="238" y="46" width="176" height="162" fill="#F8F5EF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="274" y="76" width="104" height="96" fill="#E2E8F0" stroke="#64748B" rx="4" />}
          <text x="326" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1324">BEDROOM 4 / STAFF</text>
          {showDims && <text x="326" y="190" textAnchor="middle" fontSize="10" fill="#64748B">12&apos;0&quot; × 11&apos;0&quot;</text>}

          <rect x="414" y="46" width="176" height="162" fill="#F8F5EF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="448" y="76" width="108" height="96" fill="#E2E8F0" stroke="#64748B" rx="4" />}
          <text x="502" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1324">BEDROOM 3</text>
          {showDims && <text x="502" y="190" textAnchor="middle" fontSize="10" fill="#64748B">13&apos;0&quot; × 11&apos;6&quot;</text>}

          <rect x="590" y="46" width="178" height="196" fill="#FBF7EF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="622" y="78" width="114" height="120" fill="#E8DFCE" stroke="#9E7F47" rx="5" />}
          <text x="679" y="140" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1324">MASTER SUITE</text>
          {showDims && <text x="679" y="226" textAnchor="middle" fontSize="10" fill="#64748B">16&apos;0&quot; × 14&apos;0&quot;</text>}

          <rect x="52" y="208" width="362" height="198" fill="#FFFFFF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && (
            <>
              <rect x="86" y="256" width="190" height="48" fill="#EFEAE1" stroke="#64748B" rx="5" />
              <rect x="130" y="320" width="110" height="44" fill="#DFC491" opacity="0.55" rx="4" />
            </>
          )}
          <text x="233" y="238" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1324">DOUBLE-HEIGHT LIVING &amp; DINING</text>
          {showDims && <text x="233" y="388" textAnchor="middle" fontSize="10" fill="#64748B">22&apos;0&quot; × 14&apos;0&quot;</text>}

          <rect x="414" y="208" width="176" height="198" fill="#F8F5EF" stroke="#0B1324" strokeWidth="3" />
          {showFurniture && <rect x="448" y="256" width="108" height="106" fill="#E2E8F0" stroke="#64748B" rx="4" />}
          <text x="502" y="312" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1324">BEDROOM 2</text>
          {showDims && <text x="502" y="388" textAnchor="middle" fontSize="10" fill="#64748B">13&apos;6&quot; × 12&apos;0&quot;</text>}

          <rect x="590" y="242" width="178" height="164" fill="#EFF6FF" stroke="#0B1324" strokeWidth="3" />
          <text x="679" y="320" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1324">WALK-IN &amp; SPA</text>
          {showDims && <text x="679" y="340" textAnchor="middle" fontSize="10" fill="#64748B">11&apos;0&quot; × 8&apos;6&quot;</text>}
        </>
      )}

      {/* Sky Deck Balcony */}
      <rect
        x="52"
        y="406"
        width={bhk >= 3 ? 538 : 396}
        height="82"
        fill="#F4EFE6"
        stroke="#9E7F47"
        strokeWidth="3"
        strokeDasharray="8 4"
      />
      <text
        x={52 + (bhk >= 3 ? 269 : 198)}
        y="452"
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill="#7C5E2A"
      >
        SKY DECK BALCONY · {unit.balcony_area_sqft} sq.ft · {unit.facing} View
      </text>

      {/* Rotated Vastu Compass aligned to selected unit facing */}
      <g transform="translate(705, 456)">
        <circle r="34" fill="#0B1324" />
        <g transform={`rotate(${facingDeg})`}>
          <path d="M0 -22 L7 6 L0 -2 L-7 6 Z" fill="#DFC491" />
        </g>
        <text y="22" textAnchor="middle" fontSize="8" fill="#DFC491" fontWeight="700">
          {unit.facing.toUpperCase()}
        </text>
      </g>
    </svg>
  );
}

export default function FloorPlanPage() {
  const { t } = useApp();
  const { projects, apartments } = useLiveCatalog();
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const sampleUnits = useMemo(() => {
    const pool = apartments.filter(
      (a) => projectFilter === "all" || a.project_slug === projectFilter
    );
    const byBhk = new Map<number, Apartment>();
    for (const apt of pool) {
      if (!byBhk.has(apt.bhk)) byBhk.set(apt.bhk, apt);
    }
    return Array.from(byBhk.values()).sort((a, b) => a.bhk - b.bhk);
  }, [apartments, projectFilter]);

  const [selectedId, setSelectedId] = useState<number>(sampleUnits[0]?.id ?? 1);
  const [zoom, setZoom] = useState(1);
  const [showFurniture, setShowFurniture] = useState(true);
  const [showDims, setShowDims] = useState(true);

  const unit =
    sampleUnits.find((u) => u.id === selectedId) ??
    sampleUnits[0] ??
    apartments[0];

  return (
    <div>
      <PageHero
        eyebrow={t.pages.floorPlanEyebrow}
        title={t.pages.floorPlanTitle}
        subtitle={t.pages.floorPlanSubtitle}
      >
        <button
          type="button"
          onClick={() => window.print()}
          className="h-10 px-5 rounded-full bg-white/10 border border-white/25 text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-white/20"
        >
          <Printer className="w-4 h-4" /> Print Plan
        </button>
        <Link
          href={`/apartment-3d?apartment=${unit.id}`}
          className="h-10 px-5 rounded-full bg-gold text-navy text-xs font-semibold inline-flex items-center gap-2"
        >
          <Box className="w-4 h-4" /> Open in 3D Suite
        </Link>
      </PageHero>

      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-3xl p-5 border border-navy/8 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">
              Filter Project
            </h3>
            <select aria-label="Select project"
              value={projectFilter}
              onChange={(e) => {
                setProjectFilter(e.target.value);
                setZoom(1);
              }}
              className="w-full h-10 px-3 rounded-xl bg-alabaster border border-navy/15 text-xs outline-none"
            >
              <option value="all">All Projects</option>
              {projects.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} ({p.city})
                </option>
              ))}
            </select>

            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark pt-2">
              Select BHK Layout
            </h3>
            {sampleUnits.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedId(u.id)}
                className={`w-full p-3.5 rounded-2xl border text-left transition-colors ${
                  unit.id === u.id
                    ? "bg-navy text-white border-gold"
                    : "bg-alabaster text-navy border-transparent hover:border-gold/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{u.bhk} BHK · {u.flat_number}</span>
                  <span className="text-[10px] opacity-75">{u.facing}</span>
                </div>
                <div className={`text-xs mt-0.5 tabular-nums ${unit.id === u.id ? "text-gold-light" : "text-[#64748B]"}`}>
                  {u.carpet_area_sqft} sq.ft Carpet · {formatINR(u.total_price, true)}
                </div>
              </button>
            ))}
          </div>

          <div className="bg-white rounded-3xl p-5 border border-navy/8 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold uppercase tracking-[0.18em] text-gold-dark">
                Area Breakdown
              </h3>
              <StatusBadge status={unit.status} />
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">RERA Carpet Area</span>
              <span className="font-semibold tabular-nums">{unit.carpet_area_sqft} sq.ft</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Built-Up Area</span>
              <span className="font-semibold tabular-nums">{unit.builtup_area_sqft} sq.ft</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Balcony Area</span>
              <span className="font-semibold tabular-nums">{unit.balcony_area_sqft} sq.ft</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Vastu Facing</span>
              <span className="font-semibold">{unit.facing}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Parking</span>
              <span className="font-semibold">{unit.parking_slots} Covered EV</span>
            </div>
            <div className="pt-3 border-t border-navy/8 space-y-1.5">
              {unit.room_config.map((r) => (
                <div key={r.name} className="flex justify-between">
                  <span className="text-[#4A5568]">{r.name}</span>
                  <span className="tabular-nums font-medium">{r.size}</span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-navy/8 grid grid-cols-1 gap-2 no-print">
              <Link
                href={`/flats/${unit.id}`}
                className="h-9 rounded-full bg-navy text-white text-xs font-semibold flex items-center justify-center"
              >
                Full Apartment Dossier
              </Link>
              <Link
                href={`/booking?apartment=${unit.id}`}
                className="h-9 rounded-full bg-gold text-navy text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" /> Reserve This Unit
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-9 bg-white rounded-3xl border border-navy/10 p-6 flex flex-col gap-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-navy">
                {unit.project_name} · {unit.flat_number} ({unit.configuration_label})
              </h2>
              <p className="text-xs text-[#64748B]">
                Representative {unit.bhk} BHK architectural CAD schematic (sample layout — verify final sanctioned RERA drawing before registration)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 no-print">
              <label className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-alabaster border border-navy/10 cursor-pointer">
                <input aria-label="Toggle furniture"
                  type="checkbox"
                  checked={showFurniture}
                  onChange={(e) => setShowFurniture(e.target.checked)}
                />
                Furniture
              </label>
              <label className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-alabaster border border-navy/10 cursor-pointer">
                <input aria-label="Toggle dimensions"
                  type="checkbox"
                  checked={showDims}
                  onChange={(e) => setShowDims(e.target.checked)}
                />
                Dimensions
              </label>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(0.75, z - 0.15))}
                className="p-2 rounded-full border border-navy/15"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-semibold tabular-nums w-11 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))}
                className="p-2 rounded-full border border-navy/15"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-full bg-navy text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> PDF
              </button>
            </div>
          </div>

          <div className="overflow-auto rounded-2xl bg-alabaster border border-navy/8 p-6 flex items-center justify-center min-h-130">
            <div
              style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
              className="transition-transform"
            >
              <BlueprintSvg
                unit={unit}
                showFurniture={showFurniture}
                showDims={showDims}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
