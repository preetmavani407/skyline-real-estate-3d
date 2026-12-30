"use client";

import React from "react";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { PageHero, StatusBadge } from "@/components/shared/status-badge";
import { useApp } from "@/components/providers/app-providers";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { formatINR } from "@/lib/utils";

export default function ComparePage() {
  const { apartments } = useLiveCatalog();
  const { compareIds, toggleCompare, clearCompare, t } = useApp();
  const units = compareIds
    .map((id) => apartments.find((a) => a.id === id))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  const rows: Array<{ label: string; render: (u: (typeof units)[number]) => React.ReactNode }> = [
    { label: "Project", render: (u) => u.project_name },
    { label: "Location", render: (u) => `${u.locality}, ${u.city}` },
    { label: "Tower / Floor", render: (u) => `Tower ${u.tower_code} · Floor ${u.floor_number}` },
    { label: "Configuration", render: (u) => u.configuration_label },
    { label: "Status", render: (u) => <StatusBadge status={u.status} /> },
    { label: "Total Unit Price", render: (u) => <strong className="tabular-nums">{formatINR(u.total_price)}</strong> },
    {
      label: "Rate / sq.ft Carpet",
      render: (u) => (
        <span className="tabular-nums">
          ₹{Math.round(u.total_price / u.carpet_area_sqft).toLocaleString("en-IN")}
        </span>
      ),
    },
    { label: "Carpet Area", render: (u) => <span className="tabular-nums">{u.carpet_area_sqft} sq.ft</span> },
    { label: "Built-Up Area", render: (u) => <span className="tabular-nums">{u.builtup_area_sqft} sq.ft</span> },
    { label: "Balcony Area", render: (u) => <span className="tabular-nums">{u.balcony_area_sqft} sq.ft</span> },
    { label: "Vastu Facing", render: (u) => u.facing },
    { label: "Covered Parking", render: (u) => `${u.parking_slots} Slot${u.parking_slots > 1 ? "s" : ""}` },
    { label: "Booking Token", render: (u) => <span className="tabular-nums">{formatINR(u.booking_token_amount)}</span> },
    { label: "Corner Unit", render: (u) => (u.is_corner_unit ? "Yes (PLC Included)" : "Standard") },
  ];

  return (
    <div>
      <PageHero
        eyebrow={t.pages.compareEyebrow}
        title={t.pages.compareTitle}
        subtitle={t.pages.compareSubtitle}
      >
        <Link
          href="/flats"
          className="h-10 px-5 rounded-full bg-gold text-navy text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add More Units
        </Link>
        {units.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="h-10 px-5 rounded-full border border-white/25 text-white text-xs font-semibold"
          >
            Clear All
          </button>
        )}
      </PageHero>

      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {units.length === 0 ? (
          <div className="bg-white rounded-3xl p-14 text-center border border-navy/8">
            <h2 className="font-display text-xl font-semibold text-navy">
              Your comparison tray is empty
            </h2>
            <p className="text-sm text-[#64748B] mt-2">
              Tap the scale icon on any apartment card in Flat Selection to compare side-by-side.
            </p>
            <Link
              href="/flats"
              className="mt-5 inline-flex h-10 px-6 rounded-full bg-navy text-white text-xs font-semibold items-center"
            >
              Browse Flats
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-navy/10 overflow-x-auto shadow-sm">
            <table className="w-full min-w-195 text-sm">
              <thead>
                <tr className="border-b border-navy/10">
                  <th className="p-5 text-left text-xs uppercase tracking-[0.16em] text-gold-dark w-52 bg-alabaster">
                    Specification
                  </th>
                  {units.map((u) => (
                    <th key={u.id} className="p-5 text-left align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-lg font-semibold text-navy tabular-nums">
                            {u.flat_number}
                          </div>
                          <div className="text-xs font-normal text-[#64748B]">
                            {u.project_name}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompare(u.id)}
                          aria-label={`Remove ${u.flat_number}`}
                          className="p-1 rounded-full hover:bg-slate-100 text-[#64748B]"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/6">
                {rows.map((r) => (
                  <tr key={r.label} className="hover:bg-alabaster/50">
                    <td className="py-4 px-5 text-xs font-semibold text-[#4A5568] bg-alabaster">
                      {r.label}
                    </td>
                    {units.map((u) => (
                      <td key={u.id} className="py-4 px-5 text-xs text-navy">
                        {r.render(u)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="p-5 bg-alabaster" />
                  {units.map((u) => (
                    <td key={u.id} className="p-5">
                      <div className="flex flex-col gap-2">
                        <Link
                          href={`/flats/${u.id}`}
                          className="h-9 rounded-full bg-navy text-white text-xs font-semibold flex items-center justify-center"
                        >
                          View Dossier
                        </Link>
                        {u.status === "available" && (
                          <Link
                            href={`/booking?apartment=${u.id}`}
                            className="h-9 rounded-full bg-gold text-navy text-xs font-semibold flex items-center justify-center"
                          >
                            Reserve Unit
                          </Link>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
