"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Box,
  Calculator,
  Compass,
  Heart,
  LayoutGrid,
  Link2,
  MessageCircle,
  Scale,
} from "lucide-react";
import { toast } from "sonner";
import { PageHero, StatusBadge } from "@/components/shared/status-badge";
import { CostSheetCalculator } from "@/components/shared/cost-sheet-calculator";
import { useApp } from "@/components/providers/app-providers";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import type { IndianTaxState } from "@/lib/india-cost-sheet";
import { buildWhatsAppUrl, calculateEMI, formatINR } from "@/lib/utils";

export default function FlatDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { projects, apartments, isLoading } = useLiveCatalog();
  const apt = apartments.find((a) => a.id === id);

  const { markViewed, isWishlisted, toggleWishlist, compareIds, toggleCompare, t } =
    useApp();

  useEffect(() => {
    if (apt) markViewed(apt.id);
  }, [apt, markViewed]);

  if (!apt && isLoading) {
    return (
      <div className="pt-36 pb-20 text-center px-4 text-sm text-[#64748B]">
        Loading live unit dossier…
      </div>
    );
  }

  if (!apt) {
    return (
      <div className="pt-36 pb-20 text-center px-4">
        <h1 className="font-display text-3xl font-semibold text-navy">
          Apartment Not Found
        </h1>
        <Link
          href="/flats"
          className="mt-5 inline-flex h-10 px-6 rounded-full bg-navy text-white text-xs font-semibold items-center"
        >
          Back to Flat Inventory
        </Link>
      </div>
    );
  }

  const gst = Math.round(apt.total_price * 0.05);
  const stamp = Math.round(apt.total_price * 0.049);
  const emi = calculateEMI(apt.total_price * 0.8, 8.65, 20);
  const saved = isWishlisted(apt.id);
  const compared = compareIds.includes(apt.id);
  const parentProject = projects.find((p) => p.slug === apt.project_slug);
  const taxState: IndianTaxState =
    parentProject?.state === "Maharashtra" || parentProject?.state === "Karnataka"
      ? parentProject.state
      : "Gujarat";
  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://skyline-real-estate-3d.vercel.app/flats/${apt.id}`;
  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success(t.pages.linkCopied);
    } catch {
      toast.error("Could not copy link.");
    }
  };

  return (
    <div>
      <PageHero
        eyebrow={`${apt.project_name} · Tower ${apt.tower_code} · Floor ${String(apt.floor_number).padStart(2, "0")}`}
        title={`${apt.flat_number} — ${apt.configuration_label}`}
        subtitle={`${apt.locality}, ${apt.city} · ${apt.carpet_area_sqft} sq.ft RERA Carpet · ${apt.facing} Facing`}
      >
        <StatusBadge status={apt.status} className="py-2 px-4 text-xs" />
      </PageHero>

      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {apt.images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`${apt.flat_number} view ${i + 1}`}
                className="w-full aspect-16/10 object-cover rounded-3xl border border-navy/10"
              />
            ))}
          </div>

          {/* Core Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { k: `${apt.carpet_area_sqft} sq.ft`, v: "RERA Carpet Area" },
              { k: `${apt.builtup_area_sqft} sq.ft`, v: "Built-Up Area" },
              { k: `${apt.balcony_area_sqft} sq.ft`, v: "Deck Balcony" },
              { k: `${apt.parking_slots} Covered`, v: "EV-Ready Parking" },
            ].map((s) => (
              <div
                key={s.v}
                className="bg-white p-5 rounded-2xl border border-navy/8"
              >
                <div className="font-display text-lg font-semibold text-navy tabular-nums">
                  {s.k}
                </div>
                <div className="text-xs text-[#64748B] mt-0.5">{s.v}</div>
              </div>
            ))}
          </div>

          {/* Room Dimensions */}
          <div className="bg-white rounded-3xl p-7 border border-navy/8">
            <h2 className="font-display text-xl font-semibold text-navy mb-4">
              Room Configuration &amp; Dimensions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {apt.room_config.map((room) => (
                <div
                  key={room.name}
                  className="p-4 rounded-2xl bg-alabaster flex items-center justify-between text-sm"
                >
                  <span className="font-medium text-navy">{room.name}</span>
                  <span className="font-semibold text-gold-dark tabular-nums">
                    {room.size}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-navy/8">
              {apt.highlights.map((h) => (
                <span
                  key={h}
                  className="px-3 py-1.5 rounded-full bg-navy/5 text-xs font-medium text-navy"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>

          {/* Visual Explorers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              href={`/explorer-3d?project=${apt.project_slug}&tower=${apt.tower_code}&floor=${apt.floor_number}`}
              className="p-5 rounded-2xl bg-navy text-white flex items-center gap-3 hover:bg-navy-soft"
            >
              <Box className="w-6 h-6 text-gold-light" />
              <div>
                <div className="text-sm font-semibold">3D Tower View</div>
                <div className="text-[11px] text-white/60">See exact floor position</div>
              </div>
            </Link>
            <Link
              href={`/apartment-3d?apartment=${apt.id}`}
              className="p-5 rounded-2xl bg-white border border-navy/10 hover:border-gold flex items-center gap-3"
            >
              <Compass className="w-6 h-6 text-gold-dark" />
              <div>
                <div className="text-sm font-semibold text-navy">3D Suite Interior</div>
                <div className="text-[11px] text-[#64748B]">Walk room by room</div>
              </div>
            </Link>
            <Link
              href="/floor-plan"
              className="p-5 rounded-2xl bg-white border border-navy/10 hover:border-gold flex items-center gap-3"
            >
              <LayoutGrid className="w-6 h-6 text-gold-dark" />
              <div>
                <div className="text-sm font-semibold text-navy">2D Floor Plan</div>
                <div className="text-[11px] text-[#64748B]">Printable CAD layout</div>
              </div>
            </Link>
          </div>

          <CostSheetCalculator
            initialValue={apt.total_price}
            initialState={taxState}
            initialReadyToMove={parentProject?.status === "ready_to_move"}
            projectName={apt.project_name}
            unitLabel={apt.flat_number}
            reraId={parentProject?.rera_id}
            floorRiseCharge={apt.floor_rise_charge}
            plcCharge={apt.plc_charge}
            parkingSlots={apt.parking_slots}
            allowSlider={false}
            compact
          />
        </div>

        {/* Sticky Booking & Pricing Summary */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-3xl p-6 border border-navy/10 shadow-sm lg:sticky lg:top-24 space-y-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
                Transparent INR Pricing
              </p>
              <div className="font-display text-3xl font-semibold text-navy mt-1 tabular-nums">
                {formatINR(apt.total_price)}
              </div>
              <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                ₹{Math.round(apt.total_price / apt.carpet_area_sqft).toLocaleString("en-IN")} per sq.ft carpet
              </p>
            </div>

            <div className="space-y-2.5 text-xs pt-4 border-t border-navy/8">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Base Unit Price</span>
                <span className="font-medium tabular-nums">{formatINR(apt.base_price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Floor Rise (F{apt.floor_number})</span>
                <span className="font-medium tabular-nums">{formatINR(apt.floor_rise_charge)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Preferred Location Charge (PLC)</span>
                <span className="font-medium tabular-nums">{formatINR(apt.plc_charge)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-navy/8">
                <span className="text-[#64748B]">Est. GST (5%)</span>
                <span className="tabular-nums">{formatINR(gst)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Est. Stamp Duty (~4.9%)</span>
                <span className="tabular-nums">{formatINR(stamp)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-navy/15 font-bold text-sm text-navy">
                <span>Est. All-In Outlay</span>
                <span className="tabular-nums">{formatINR(apt.total_price + gst + stamp)}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-alabaster flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#4A5568]">
                <Calculator className="w-4 h-4 text-gold-dark" /> Est. EMI (80% / 20Y)
              </span>
              <Link
                href={`/emi-calculator?price=${apt.total_price}`}
                className="font-bold text-navy hover:text-gold-dark tabular-nums"
              >
                {formatINR(emi.monthlyEmi)}/mo
              </Link>
            </div>

            {apt.status === "available" ? (
              <Link
                href={`/booking?apartment=${apt.id}`}
                className="w-full h-12 rounded-full bg-gold hover:bg-gold-light text-navy text-sm font-bold flex items-center justify-center transition-colors shadow-lg shadow-[#C9A96E]/25"
              >
                Reserve Unit ({formatINR(apt.booking_token_amount, true)} Token)
              </Link>
            ) : (
              <div className="w-full py-3 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold text-center">
                Currently Unavailable for New Booking
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(apt.id)}
                className={`h-10 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  saved
                    ? "border-rose-300 bg-rose-50 text-rose-600"
                    : "border-navy/15 text-navy"
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
                {saved ? "Saved" : "Wishlist"}
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(apt.id)}
                className={`h-10 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  compared
                    ? "border-gold bg-gold/15 text-gold-dark"
                    : "border-navy/15 text-navy"
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                {compared ? "Comparing" : "Compare"}
              </button>
            </div>

            <a
              href={buildWhatsAppUrl(
                `Hello SKYLINE, I am interested in ${apt.project_name} unit ${apt.flat_number} (${apt.configuration_label}). View: ${shareUrl}`
              )}
              target="_blank"
              rel="noreferrer"
              className="w-full h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> {t.pages.shareWhatsApp}
            </a>
            <button
              type="button"
              onClick={handleCopyShare}
              className="w-full h-9 rounded-full border border-navy/15 hover:border-gold text-navy text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Link2 className="w-3.5 h-3.5" /> {t.pages.copyLink}
            </button>
          </div>
        </aside>
      </section>
    </div>
  );
}
