"use client";

import { useMemo, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import {
  calculateIndiaCostSheet,
  INDIAN_STATE_TAX_RULES,
  type IndianTaxState,
} from "@/lib/india-cost-sheet";
import { downloadCostSheetPdf } from "@/lib/pdf-generator";
import { formatINR } from "@/lib/utils";

interface CostSheetCalculatorProps {
  initialValue?: number;
  initialState?: IndianTaxState;
  initialReadyToMove?: boolean;
  projectName?: string;
  unitLabel?: string;
  reraId?: string;
  floorRiseCharge?: number;
  plcCharge?: number;
  parkingSlots?: number;
  allowSlider?: boolean;
  compact?: boolean;
}

export function CostSheetCalculator({
  initialValue = 16000000,
  initialState = "Gujarat",
  initialReadyToMove = false,
  projectName,
  unitLabel,
  reraId,
  floorRiseCharge = 0,
  plcCharge = 0,
  parkingSlots = 1,
  allowSlider = true,
  compact = false,
}: CostSheetCalculatorProps) {
  const [agreementValue, setAgreementValue] = useState(initialValue);
  const [state, setState] = useState<IndianTaxState>(initialState);
  const [isFemaleBuyer, setIsFemaleBuyer] = useState(false);
  const [isReadyToMove, setIsReadyToMove] = useState(initialReadyToMove);
  const [includeParking, setIncludeParking] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const breakdown = useMemo(
    () =>
      calculateIndiaCostSheet({
        agreementValue: allowSlider ? agreementValue : initialValue,
        state,
        isFemaleBuyer,
        isReadyToMove,
        floorRiseCharge,
        plcCharge,
        parkingSlots: includeParking ? parkingSlots : 0,
        parkingCostPerSlot: includeParking ? 450000 : 0,
        maintenanceDeposit: 250000,
      }),
    [
      agreementValue,
      allowSlider,
      initialValue,
      state,
      isFemaleBuyer,
      isReadyToMove,
      floorRiseCharge,
      plcCharge,
      includeParking,
      parkingSlots,
    ]
  );

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadCostSheetPdf({
        title: "All-In INR Cost Sheet",
        projectName,
        unitLabel,
        reraId,
        state,
        isFemaleBuyer,
        isReadyToMove,
        breakdown,
      });
      toast.success("Branded INR Cost Sheet PDF downloaded.");
    } catch {
      toast.error("Could not generate PDF.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className={`bg-navy text-white rounded-3xl border border-gold/25 ${
        compact ? "p-6 space-y-5" : "p-7 sm:p-8 space-y-6"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-gold font-semibold flex items-center gap-1.5">
            <FileSpreadsheet className="w-3.5 h-3.5" /> Official-Style India Tax Estimator
          </p>
          <h3 className="font-display text-2xl font-semibold mt-1">
            Stamp Duty, Registration, GST &amp; CLP Schedule
          </h3>
        </div>
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="h-10 px-5 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          {downloading ? "Generating PDF..." : "Download Cost-Sheet PDF"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-5">
          {allowSlider && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-white/75">Agreement Value</span>
                <span className="font-semibold text-gold-light tabular-nums">
                  {formatINR(agreementValue)}
                </span>
              </div>
              <input
                aria-label="Agreement value"
                type="range"
                min={6000000}
                max={120000000}
                step={500000}
                value={agreementValue}
                onChange={(e) => setAgreementValue(Number(e.target.value))}
                className="w-full accent-gold"
              />
            </div>
          )}

          <div>
            <div className="text-xs text-white/65 mb-2">State Stamp Duty Rules</div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(INDIAN_STATE_TAX_RULES) as IndianTaxState[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setState(s)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                    state === s ? "bg-gold text-navy" : "bg-white/10 text-white hover:bg-white/15"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <label className="flex items-center gap-2 p-3 rounded-2xl bg-white/6 border border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={isFemaleBuyer}
                onChange={(e) => setIsFemaleBuyer(e.target.checked)}
                className="accent-gold"
              />
              <span>Female Buyer Rebate</span>
            </label>
            <label className="flex items-center gap-2 p-3 rounded-2xl bg-white/6 border border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={isReadyToMove}
                onChange={(e) => setIsReadyToMove(e.target.checked)}
                className="accent-gold"
              />
              <span>Ready-to-Move (OC)</span>
            </label>
            <label className="flex items-center gap-2 p-3 rounded-2xl bg-white/6 border border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={includeParking}
                onChange={(e) => setIncludeParking(e.target.checked)}
                className="accent-gold"
              />
              <span>EV Parking ({parkingSlots})</span>
            </label>
          </div>

          <p className="text-[11px] text-white/60 leading-relaxed">{breakdown.stateNote}</p>
        </div>

        <div className="lg:col-span-6 bg-white/5 rounded-2xl p-5 border border-white/10 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-white/70">Base Agreement Value</span>
            <span className="tabular-nums font-medium">{formatINR(breakdown.baseValue)}</span>
          </div>
          {breakdown.parkingCharge > 0 && (
            <div className="flex justify-between">
              <span className="text-white/70">Covered EV Parking ({parkingSlots} slot)</span>
              <span className="tabular-nums font-medium">{formatINR(breakdown.parkingCharge)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-white/70">Clubhouse &amp; Maintenance Corpus</span>
            <span className="tabular-nums font-medium">{formatINR(breakdown.maintenanceDeposit)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/70">Stamp Duty ({breakdown.stampDutyPercent}%)</span>
            <span className="tabular-nums font-medium">{formatINR(breakdown.stampDutyAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/70">Registration Fee ({breakdown.registrationPercent}%)</span>
            <span className="tabular-nums font-medium">{formatINR(breakdown.registrationAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/70">
              GST ({breakdown.gstPercent}% {isReadyToMove ? "OC Exempt" : "Under Construction"})
            </span>
            <span className="tabular-nums font-medium">{formatINR(breakdown.gstAmount)}</span>
          </div>
          <div className="flex justify-between pt-3 border-t border-white/15 font-display text-xl text-gold-light">
            <span>All-In Estimated Outlay</span>
            <span className="tabular-nums">{formatINR(breakdown.allInTotal)}</span>
          </div>
        </div>
      </div>

      {/* 5-Stage CLP Payment Schedule */}
      <div className="pt-4 border-t border-white/10">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light mb-3">
          5-Stage Construction-Linked Payment Plan (CLP)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {breakdown.clpSchedule.map((m) => (
            <div
              key={m.stage}
              className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs space-y-1"
            >
              <div className="text-gold font-bold tabular-nums">{m.percent}% · {m.timing}</div>
              <div className="text-white/90 font-medium leading-snug">{m.stage}</div>
              <div className="font-display text-sm font-semibold tabular-nums text-white pt-1">
                {formatINR(m.amount, true)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
