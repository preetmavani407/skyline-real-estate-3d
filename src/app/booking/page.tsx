"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHero, StatusBadge } from "@/components/shared/status-badge";
import { useApp } from "@/components/providers/app-providers";
import { PAYMENT_PLANS } from "@/lib/data/seed";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { calculateIndiaCostSheet, type IndianTaxState } from "@/lib/india-cost-sheet";
import { formatINR, isValidIndianPhone } from "@/lib/utils";
import type { BookingRecord, PaymentPlan } from "@/types/database";

const STAGES = [
  "Select Unit",
  "Buyer Details",
  "Payment Plan",
  "Review & Lock",
];

function BookingContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const { addLocalBooking } = useApp();
  const { projects: allProjects, towers: allTowers, apartments: allApartments } = useLiveCatalog();

  const initialAptId = sp.get("apartment") ? Number(sp.get("apartment")) : null;
  const initialApt = initialAptId
    ? allApartments.find((a) => a.id === initialAptId)
    : undefined;

  const [step, setStep] = useState(initialApt ? 1 : 0);
  const [city, setCity] = useState(initialApt?.city ?? "Ahmedabad");
  const [projectSlug, setProjectSlug] = useState(
    initialApt?.project_slug ?? "skyline-residency"
  );
  const [towerCode, setTowerCode] = useState(initialApt?.tower_code ?? "A");
  const [floorNum, setFloorNum] = useState(initialApt?.floor_number ?? 1);
  const [aptId, setAptId] = useState<number>(initialApt?.id ?? 1);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [coApplicantName, setCoApplicantName] = useState("");
  const [address, setAddress] = useState("");
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>("clp");
  const [isFemaleBuyer, setIsFemaleBuyer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [availabilityCheck, setAvailabilityCheck] = useState<"idle" | "checking" | "available" | "unavailable">("idle");

  React.useEffect(() => {
    if (step !== 3) return;
    let cancelled = false;
    const check = async () => {
      setAvailabilityCheck("checking");
      try {
        const res = await fetch(
          `/api/apartments?project=${encodeURIComponent(projectSlug)}&tower=${encodeURIComponent(towerCode)}&floor=${floorNum}&limit=20`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          if (!cancelled) setAvailabilityCheck("idle");
          return;
        }
        const json = (await res.json()) as { data?: Array<{ id: number; status: string }> };
        const live = json.data?.find((u) => u.id === aptId);
        if (!cancelled) {
          setAvailabilityCheck(live ? (live.status === "available" ? "available" : "unavailable") : "idle");
        }
      } catch {
        if (!cancelled) setAvailabilityCheck("idle");
      }
    };
    check();
    return () => {
      cancelled = true;
    };
  }, [step, projectSlug, towerCode, floorNum, aptId]);

  const cityProjects = useMemo(
    () => allProjects.filter((p) => p.city === city),
    [allProjects, city]
  );
  const towers = useMemo(
    () => allTowers.filter((t) => t.project_slug === projectSlug),
    [allTowers, projectSlug]
  );
  const activeTower = towers.find((t) => t.code === towerCode) ?? towers[0];
  const floorUnits = useMemo(
    () =>
      allApartments.filter(
        (a) =>
          a.project_slug === projectSlug &&
          a.tower_code === activeTower?.code &&
          a.floor_number === floorNum
      ),
    [allApartments, projectSlug, activeTower, floorNum]
  );
  const selectedApt =
    floorUnits.find((a) => a.id === aptId) ??
    allApartments.find((a) => a.id === aptId && a.project_slug === projectSlug) ??
    floorUnits.find((a) => a.status === "available") ??
    floorUnits[0] ??
    allApartments[0];

  const selectedProject =
    allProjects.find((p) => p.slug === selectedApt.project_slug) ?? allProjects[0];
  const taxState: IndianTaxState =
    selectedProject.state === "Maharashtra" || selectedProject.state === "Karnataka"
      ? selectedProject.state
      : "Gujarat";
  const costSheet = calculateIndiaCostSheet({
    agreementValue: selectedApt.total_price,
    state: taxState,
    isFemaleBuyer,
    isReadyToMove: selectedProject.status === "ready_to_move",
    floorRiseCharge: selectedApt.floor_rise_charge,
    plcCharge: selectedApt.plc_charge,
    parkingSlots: selectedApt.parking_slots,
    parkingCostPerSlot: 0,
    maintenanceDeposit: 0,
  });
  const gst = costSheet.gstAmount;
  const stamp = costSheet.stampDutyAmount;
  const registrationFee = costSheet.registrationAmount;
  const totalPayable = costSheet.allInTotal;

  const handleLockAndProceed = async () => {
    if (!customerName.trim() || !customerEmail.includes("@") || !isValidIndianPhone(customerPhone)) {
      toast.error("Enter valid name, email, and 10-digit Indian mobile number.");
      setStep(1);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apartmentId: selectedApt.id,
          paymentPlan,
          customerName,
          customerEmail,
          customerPhone,
          coApplicantName,
          address,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        code?: string;
        mode?: string;
        notice?: string;
        booking?: BookingRecord;
      };

      if (res.status === 401 && json.code === "AUTH_REQUIRED") {
        toast.error("Please sign in to lock this apartment.");
        router.push(`/login?redirect=/booking?apartment=${selectedApt.id}`);
        return;
      }

      if (!res.ok || !json.booking) {
        toast.error(json.error ?? "Unable to reserve this unit.");
        return;
      }

      addLocalBooking(json.booking);
      if (json.mode === "sandbox_draft") {
        toast.warning("Reserved as local draft (configure Supabase for DB lock).");
      } else {
        toast.success(`Unit ${selectedApt.flat_number} locked atomically for 30 minutes.`);
      }
      router.push(`/payment?booking=${encodeURIComponent(json.booking.booking_ref)}`);
    } catch {
      toast.error("Network error while reserving apartment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STAGES.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => i <= step && setStep(i)}
            className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
              i === step
                ? "bg-navy text-white border-gold"
                : i < step
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-white border-navy/10 text-[#64748B]"
            }`}
          >
            <span
              className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                i < step
                  ? "bg-emerald-600 text-white"
                  : i === step
                    ? "bg-gold text-navy"
                    : "bg-slate-100 text-slate-500"
              }`}
            >
              {i < step ? <Check className="w-4 h-4" /> : i + 1}
            </span>
            <span className="text-xs font-semibold">{label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white rounded-3xl p-7 border border-navy/8 shadow-sm">
          {step === 0 && (
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-semibold text-navy">
                Steps 1–5: Choose City, Project, Tower, Floor &amp; Apartment
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#4A5568]">1. City</label>
                  <select aria-label="Select city"
                    value={city}
                    onChange={(e) => {
                      const c = e.target.value;
                      setCity(c);
                      const firstP = allProjects.find((p) => p.city === c);
                      if (firstP) {
                        setProjectSlug(firstP.slug);
                        const firstT = allTowers.find((t) => t.project_slug === firstP.slug);
                        if (firstT) setTowerCode(firstT.code);
                        setFloorNum(1);
                        const firstUnit = allApartments.find(
                          (a) => a.project_slug === firstP.slug && a.status === "available"
                        );
                        if (firstUnit) {
                          setTowerCode(firstUnit.tower_code);
                          setFloorNum(firstUnit.floor_number);
                          setAptId(firstUnit.id);
                        }
                      }
                    }}
                    className="mt-1.5 w-full h-11 px-3 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
                  >
                    {["Ahmedabad", "Mumbai", "Gandhinagar", "Bengaluru"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5568]">2. Project</label>
                  <select aria-label="Select project"
                    value={projectSlug}
                    onChange={(e) => {
                      setProjectSlug(e.target.value);
                      const firstT = allTowers.find((t) => t.project_slug === e.target.value);
                      if (firstT) setTowerCode(firstT.code);
                      setFloorNum(1);
                    }}
                    className="mt-1.5 w-full h-11 px-3 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
                  >
                    {cityProjects.map((p) => (
                      <option key={p.slug} value={p.slug}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5568]">3. Tower</label>
                  <select aria-label="Select tower"
                    value={activeTower?.code ?? "A"}
                    onChange={(e) => {
                      setTowerCode(e.target.value);
                      setFloorNum(1);
                    }}
                    className="mt-1.5 w-full h-11 px-3 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
                  >
                    {towers.map((t) => (
                      <option key={t.id} value={t.code}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5568]">4. Floor</label>
                  <select aria-label="Select floor"
                    value={floorNum}
                    onChange={(e) => setFloorNum(Number(e.target.value))}
                    className="mt-1.5 w-full h-11 px-3 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
                  >
                    {Array.from({ length: activeTower?.total_floors ?? 12 }, (_, i) => i + 1).map((f) => (
                      <option key={f} value={f}>Floor {String(f).padStart(2, "0")}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5568] block mb-2">
                  5. Select Apartment (Green = Available)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {floorUnits.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      disabled={u.status !== "available"}
                      onClick={() => setAptId(u.id)}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        selectedApt.id === u.id
                          ? "border-gold bg-gold/10"
                          : u.status === "available"
                            ? "border-navy/10 hover:border-gold/60"
                            : "border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display font-semibold tabular-nums">{u.flat_number}</span>
                        <StatusBadge status={u.status} />
                      </div>
                      <div className="text-xs text-[#64748B] mt-1">
                        {u.configuration_label} · {u.carpet_area_sqft} sq.ft · {u.facing}
                      </div>
                      <div className="font-semibold text-sm text-navy mt-1 tabular-nums">
                        {formatINR(u.total_price)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={selectedApt.status !== "available"}
                onClick={() => setStep(1)}
                className="h-12 px-8 rounded-full bg-navy hover:bg-navy-soft text-white text-xs font-bold tracking-wider uppercase disabled:opacity-40"
              >
                Continue to Buyer Details →
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-navy">
                  Steps 7–8: Customer &amp; Applicant Details
                </h2>
                <Link href="/login" className="text-xs font-semibold text-gold-dark hover:underline">
                  Already registered? Sign In →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#4A5568]">Full Legal Name *</label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar Patel"
                    className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5568]">Indian Mobile (+91) *</label>
                  <input
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="9825012345"
                    className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5568]">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="rajesh@example.com"
                    className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5568]">Co-Applicant Name (Optional)</label>
                  <input
                    value={coApplicantName}
                    onChange={(e) => setCoApplicantName(e.target.value)}
                    placeholder="Spouse / family member"
                    className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">Residential Address</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City, State, PIN Code"
                  className="mt-1.5 w-full p-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="h-11 px-6 rounded-full border border-navy/15 text-xs font-semibold"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!customerName.trim() || !customerEmail.includes("@") || !isValidIndianPhone(customerPhone)) {
                      toast.error("Please fill valid name, email, and 10-digit Indian phone.");
                      return;
                    }
                    setStep(2);
                  }}
                  className="h-11 px-7 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider"
                >
                  Choose Payment Plan →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-display text-2xl font-semibold text-navy">
                Step 9: Select Payment Plan
              </h2>
              <div className="space-y-3">
                {PAYMENT_PLANS.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setPaymentPlan(plan.id)}
                    className={`w-full p-5 rounded-2xl border text-left transition-all ${
                      paymentPlan === plan.id
                        ? "border-gold bg-gold/10"
                        : "border-navy/10 hover:border-gold/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-semibold text-navy">
                        {plan.name}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-navy text-gold-light text-[10px] font-semibold">
                        {plan.tag}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">{plan.summary}</p>
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="h-11 px-6 rounded-full border border-navy/15 text-xs font-semibold"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="h-11 px-7 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider"
                >
                  Review Booking Summary →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-semibold text-navy">
                Step 10: Review &amp; Atomically Reserve Unit
              </h2>
              <div className="p-5 rounded-2xl bg-alabaster border border-navy/8 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Applicant</span>
                  <span className="font-semibold">{customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Contact</span>
                  <span className="font-semibold tabular-nums">{customerPhone} · {customerEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Selected Residence</span>
                  <span className="font-semibold">{selectedApt.project_name} · {selectedApt.flat_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Payment Plan</span>
                  <span className="font-semibold uppercase">{paymentPlan.replace("_", " ")}</span>
                </div>
              </div>
              <div className={`p-4 rounded-2xl border text-xs flex items-start gap-2.5 ${
                availabilityCheck === "unavailable"
                  ? "bg-red-50 border-red-200 text-red-900"
                  : "bg-emerald-50 border-emerald-200 text-emerald-900"
              }`}>
                <Lock className={`w-4 h-4 shrink-0 mt-0.5 ${
                  availabilityCheck === "unavailable" ? "text-red-700" : "text-emerald-700"
                }`} />
                <p>
                  <strong>
                    {availabilityCheck === "checking"
                      ? "Revalidating live availability…"
                      : availabilityCheck === "available"
                        ? "Availability Confirmed."
                        : availabilityCheck === "unavailable"
                          ? "Unit No Longer Available."
                          : "Atomic Lock Ready."}
                  </strong>{" "}
                  Clicking below executes our server-side atomic reservation check (`pg_advisory_xact_lock` + `FOR UPDATE` + partial unique index in Supabase PostgreSQL) holding this flat exclusively for 30 minutes while you complete Razorpay payment.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="h-12 px-6 rounded-full border border-navy/15 text-xs font-semibold"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  disabled={submitting || selectedApt.status !== "available" || availabilityCheck === "unavailable"}
                  onClick={handleLockAndProceed}
                  className="flex-1 h-12 rounded-full bg-gold hover:bg-gold-light text-navy text-sm font-bold transition-colors disabled:opacity-50"
                >
                  {submitting
                    ? "Locking Unit Atomically..."
                    : `Reserve Unit & Proceed to Payment (${formatINR(selectedApt.booking_token_amount)})`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Summary Card */}
        <aside className="lg:col-span-4 bg-navy text-white rounded-3xl overflow-hidden border border-gold/25 h-fit lg:sticky lg:top-24">
          <div className="relative h-36 w-full overflow-hidden">
            <img
              src={selectedApt.images[0] ?? "/images/interior-bedroom.jpg"}
              alt={`${selectedApt.flat_number} preview`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-[#0B1324] via-[#0B1324]/40 to-transparent" />
            <div className="absolute top-3 right-3">
              <StatusBadge status={selectedApt.status} />
            </div>
            <span className="absolute bottom-3 left-5 text-[10px] uppercase tracking-[0.18em] text-gold-light font-semibold">
              Booking Summary
            </span>
          </div>
          <div className="p-6 space-y-4">
          <div>
            <h3 className="font-display text-2xl font-semibold tabular-nums">
              {selectedApt.flat_number}
            </h3>
            <p className="text-xs text-white/70">
              {selectedApt.project_name} · {selectedApt.tower_name} · Floor {selectedApt.floor_number}
            </p>
            <p className="text-xs text-gold-light mt-1">
              {selectedApt.configuration_label} · {selectedApt.carpet_area_sqft} sq.ft · {selectedApt.facing}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/floor-plan"
              className="flex-1 h-8 rounded-full bg-white/10 hover:bg-white/15 text-[11px] font-semibold flex items-center justify-center"
            >
              2D Floor Plan
            </Link>
            <Link
              href={`/apartment-3d?apartment=${selectedApt.id}`}
              className="flex-1 h-8 rounded-full bg-white/10 hover:bg-white/15 text-[11px] font-semibold flex items-center justify-center"
            >
              3D Interior
            </Link>
          </div>
          <div className="space-y-2 pt-4 border-t border-white/10 text-xs">
            <label className="flex items-center gap-2 pb-2 text-white/80 cursor-pointer">
              <input
                type="checkbox"
                checked={isFemaleBuyer}
                onChange={(e) => setIsFemaleBuyer(e.target.checked)}
                className="accent-gold"
              />
              <span>Female buyer tax rebate ({taxState})</span>
            </label>
            <div className="flex justify-between text-white/75">
              <span>Unit Total (Incl. Rise &amp; PLC)</span>
              <span className="tabular-nums">{formatINR(selectedApt.total_price)}</span>
            </div>
            <div className="flex justify-between text-white/75">
              <span>Est. GST ({costSheet.gstPercent}%{selectedProject.status === "ready_to_move" ? " OC Exempt" : ""})</span>
              <span className="tabular-nums">{formatINR(gst)}</span>
            </div>
            <div className="flex justify-between text-white/75">
              <span>Est. Stamp Duty ({costSheet.stampDutyPercent}% · {taxState})</span>
              <span className="tabular-nums">{formatINR(stamp)}</span>
            </div>
            <div className="flex justify-between text-white/75">
              <span>Est. Registration ({costSheet.registrationPercent}%)</span>
              <span className="tabular-nums">{formatINR(registrationFee)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-white/15 font-semibold text-sm">
              <span>Est. Total Payable</span>
              <span className="tabular-nums">{formatINR(totalPayable)}</span>
            </div>
            <div className="flex justify-between pt-2 text-gold-light font-bold text-base">
              <span>Refundable Token Due Now</span>
              <span className="tabular-nums">{formatINR(selectedApt.booking_token_amount)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-white/60 pt-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            Secured by Razorpay HMAC verification &amp; RERA disclosures.
          </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function BookingPage() {
  const { t } = useApp();
  return (
    <div>
      <PageHero
        eyebrow={t.pages.bookingEyebrow}
        title={t.pages.bookingTitle}
        subtitle={t.pages.bookingSubtitle}
      />
      <Suspense fallback={<div className="p-16 text-center text-sm">Loading booking console…</div>}>
        <BookingContent />
      </Suspense>
    </div>
  );
}
