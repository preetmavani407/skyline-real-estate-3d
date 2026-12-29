"use client";

import Link from "next/link";
import { Box, Compass, Heart, Maximize2, Scale } from "lucide-react";
import { useApp } from "@/components/providers/app-providers";
import { StatusBadge } from "./status-badge";
import { cn, formatINR } from "@/lib/utils";
import type { Apartment } from "@/types/database";

export function ApartmentCard({ apartment }: { apartment: Apartment }) {
  const { isWishlisted, toggleWishlist, compareIds, toggleCompare } = useApp();
  const saved = isWishlisted(apartment.id);
  const compared = compareIds.includes(apartment.id);

  return (
    <article className="group rounded-2xl bg-white border border-navy/8 hover:border-gold/60 p-5 shadow-[0_10px_30px_-22px_rgba(11,19,36,0.3)] hover:shadow-[0_22px_48px_-24px_rgba(11,19,36,0.35)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-dark truncate">
              {apartment.project_name} · Tower {apartment.tower_code}
            </div>
            <h3 className="font-display text-lg font-semibold text-navy mt-0.5 tabular-nums">
              {apartment.flat_number}{" "}
              <span className="text-sm font-medium text-[#64748B]">
                · Floor {String(apartment.floor_number).padStart(2, "0")}
              </span>
            </h3>
          </div>
          <StatusBadge status={apartment.status} />
        </div>

        <p className="text-xs text-[#4A5568] mt-1">
          {apartment.configuration_label} · {apartment.locality}, {apartment.city}
        </p>

        <div className="grid grid-cols-3 gap-2 my-4 p-3 rounded-xl bg-alabaster border border-navy/6 text-center">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#64748B]">
              Carpet
            </div>
            <div className="text-xs font-semibold text-navy tabular-nums mt-0.5">
              {apartment.carpet_area_sqft} sq.ft
            </div>
          </div>
          <div className="border-x border-navy/8">
            <div className="text-[10px] uppercase tracking-wider text-[#64748B] flex items-center justify-center gap-0.5">
              <Compass className="w-3 h-3 text-gold-dark" /> Facing
            </div>
            <div className="text-xs font-semibold text-navy mt-0.5">
              {apartment.facing}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#64748B]">
              Parking
            </div>
            <div className="text-xs font-semibold text-navy mt-0.5">
              {apartment.parking_slots} Covered
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#64748B]">
              All-Inclusive Base
            </div>
            <div className="font-display text-xl font-semibold text-navy tabular-nums">
              {formatINR(apartment.total_price, true)}
            </div>
          </div>
          <div className="text-right text-[11px] text-[#64748B] tabular-nums">
            ₹{Math.round(apartment.total_price / apartment.carpet_area_sqft).toLocaleString("en-IN")} / sq.ft
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 pt-3 border-t border-navy/8">
        <Link
          href={`/flats/${apartment.id}`}
          className="flex-1 h-9 rounded-full bg-navy hover:bg-navy-soft text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          Details
        </Link>
        {apartment.status === "available" && (
          <Link
            href={`/booking?apartment=${apartment.id}`}
            className="flex-1 h-9 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-semibold inline-flex items-center justify-center transition-colors"
          >
            Reserve
          </Link>
        )}
        <Link
          href={`/explorer-3d?project=${apartment.project_slug}&tower=${apartment.tower_code}&floor=${apartment.floor_number}`}
          aria-label="Inspect floor in 3D"
          title="Open in 3D Explorer"
          className="h-9 w-9 rounded-full border border-navy/15 text-navy hover:border-gold hover:text-gold-dark flex items-center justify-center transition-colors shrink-0"
        >
          <Box className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => toggleCompare(apartment.id)}
          aria-label="Compare unit"
          className={cn(
            "h-9 w-9 rounded-full border flex items-center justify-center transition-colors shrink-0",
            compared
              ? "border-gold bg-gold/15 text-gold-dark"
              : "border-navy/15 text-[#4A5568] hover:border-gold"
          )}
        >
          <Scale className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleWishlist(apartment.id)}
          aria-label="Save to wishlist"
          className={cn(
            "h-9 w-9 rounded-full border flex items-center justify-center transition-colors shrink-0",
            saved
              ? "border-rose-300 bg-rose-50 text-rose-600"
              : "border-navy/15 text-[#4A5568] hover:border-rose-300"
          )}
        >
          <Heart className={cn("w-3.5 h-3.5", saved && "fill-current")} />
        </button>
      </div>
    </article>
  );
}
