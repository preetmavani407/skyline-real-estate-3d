"use client";

import type { CostSheetBreakdown } from "@/lib/india-cost-sheet";
import type { BookingRecord } from "@/types/database";

function pdfInr(amount: number): string {
  return `INR ${Math.round(amount).toLocaleString("en-IN")}`;
}

function pdfDate(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return iso ?? "";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

async function createBrandedDoc(title: string, subtitle: string) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const w = doc.internal.pageSize.getWidth();

  // Midnight Navy Header Band
  doc.setFillColor(11, 19, 36);
  doc.rect(0, 0, w, 96, "F");

  // Champagne Gold Accent Rule
  doc.setFillColor(201, 169, 110);
  doc.rect(0, 96, w, 4, "F");

  doc.setTextColor(201, 169, 110);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("SKYLINE  |  DISCOVER. VISUALIZE. SELECT. BOOK.", 40, 34);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(21);
  doc.text(title, 40, 62);

  doc.setTextColor(210, 218, 232);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(subtitle, 40, 80);

  doc.setTextColor(31, 41, 55);
  return { doc, w };
}

function drawFooter(doc: import("jspdf").jsPDF, w: number) {
  const h = doc.internal.pageSize.getHeight();
  doc.setDrawColor(226, 232, 240);
  doc.line(40, h - 54, w - 40, h - 54);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "SKYLINE Real Estate Marketplace (India) — Indicative RERA-aligned computer-generated document. No signature required.",
    40,
    h - 38
  );
  doc.text(`Generated: ${pdfDate()}`, w - 140, h - 38);
}

function drawRow(
  doc: import("jspdf").jsPDF,
  y: number,
  w: number,
  label: string,
  value: string,
  bold = false,
  shaded = false
) {
  if (shaded) {
    doc.setFillColor(246, 245, 241);
    doc.rect(40, y - 14, w - 80, 22, "F");
  }
  doc.setFont("helvetica", bold ? "bold" : "normal");
  doc.setFontSize(bold ? 10.5 : 10);
  doc.setTextColor(bold ? 11 : 51, bold ? 19 : 65, bold ? 36 : 85);
  doc.text(label, 50, y);
  doc.text(value, w - 50, y, { align: "right" });
  return y + 23;
}

export async function downloadBookingReceiptPdf(booking: BookingRecord) {
  const { doc, w } = await createBrandedDoc(
    "Booking Confirmation & Receipt",
    `Reference: ${booking.booking_ref}  |  Issued: ${pdfDate(booking.created_at)}`
  );

  let y = 132;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(11, 19, 36);
  doc.text("APPLICANT & RESIDENCE SUMMARY", 40, y);
  y += 18;

  y = drawRow(doc, y, w, "Primary Applicant", booking.customer_name, true, true);
  y = drawRow(doc, y, w, "Email / Mobile", `${booking.customer_email} | ${booking.customer_phone}`);
  y = drawRow(doc, y, w, "Project & Tower", `${booking.project_name} - ${booking.tower_name}`, false, true);
  y = drawRow(doc, y, w, "Unit & Configuration", `${booking.flat_number} (${booking.bhk} BHK | ${booking.carpet_area_sqft} sq.ft Carpet)`);
  y = drawRow(doc, y, w, "Booking Status", booking.status.replace(/_/g, " ").toUpperCase(), true, true);
  y = drawRow(doc, y, w, "Payment Status", booking.payment_status.replace(/_/g, " ").toUpperCase());

  if (booking.is_local_draft) {
    doc.setFontSize(9);
    doc.setTextColor(180, 83, 9);
    doc.text(
      "NOTE: Draft reservation preview pending live Razorpay payment verification.",
      40,
      y + 4
    );
    y += 18;
  }

  y += 18;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(11, 19, 36);
  doc.text("INR COST BREAKDOWN", 40, y);
  y += 18;

  y = drawRow(doc, y, w, "Unit Agreement Value", pdfInr(booking.unit_price), false, true);
  y = drawRow(doc, y, w, "Estimated GST (5%)", pdfInr(booking.gst_amount));
  y = drawRow(doc, y, w, "Estimated Stamp Duty (~4.9%)", pdfInr(booking.stamp_duty_amount), false, true);
  y = drawRow(
    doc,
    y,
    w,
    "Estimated All-In Value",
    pdfInr(booking.unit_price + booking.gst_amount + booking.stamp_duty_amount),
    true
  );
  y = drawRow(doc, y, w, "Token Amount Due / Paid", pdfInr(booking.token_amount), true, true);

  drawFooter(doc, w);
  doc.save(`SKYLINE-Receipt-${booking.booking_ref}.pdf`);
}

export async function downloadCostSheetPdf(params: {
  title: string;
  projectName?: string;
  unitLabel?: string;
  reraId?: string;
  state: string;
  isFemaleBuyer: boolean;
  isReadyToMove: boolean;
  breakdown: CostSheetBreakdown;
}) {
  const { doc, w } = await createBrandedDoc(
    "All-In INR Cost Sheet",
    `${params.projectName ?? "SKYLINE Residences"}${params.unitLabel ? ` - ${params.unitLabel}` : ""}  |  ${params.state}`
  );

  let y = 132;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(11, 19, 36);
  doc.text("STATUTORY TAX & COST SUMMARY", 40, y);
  y += 18;

  if (params.reraId) {
    y = drawRow(doc, y, w, "RERA Registration ID", params.reraId, false, true);
  }
  y = drawRow(
    doc,
    y,
    w,
    "Buyer / Possession Profile",
    `${params.isFemaleBuyer ? "Female Buyer" : "Standard"} | ${params.isReadyToMove ? "Ready-to-Move (OC)" : "Under Construction"}`
  );
  y = drawRow(doc, y, w, "Base Agreement Value", pdfInr(params.breakdown.baseValue), true, true);
  if (params.breakdown.floorRiseCharge > 0) {
    y = drawRow(doc, y, w, "Included Floor Rise Charge", pdfInr(params.breakdown.floorRiseCharge));
  }
  if (params.breakdown.plcCharge > 0) {
    y = drawRow(doc, y, w, "Included PLC Charge", pdfInr(params.breakdown.plcCharge));
  }
  if (params.breakdown.parkingCharge > 0) {
    y = drawRow(doc, y, w, "Covered EV Parking Allocation", pdfInr(params.breakdown.parkingCharge), false, true);
  }
  if (params.breakdown.maintenanceDeposit > 0) {
    y = drawRow(doc, y, w, "Clubhouse & Corpus Deposit", pdfInr(params.breakdown.maintenanceDeposit));
  }
  y = drawRow(
    doc,
    y,
    w,
    `Stamp Duty (${params.state} @ ${params.breakdown.stampDutyPercent}%)`,
    pdfInr(params.breakdown.stampDutyAmount),
    false,
    true
  );
  y = drawRow(
    doc,
    y,
    w,
    `Registration Fee (${params.breakdown.registrationPercent}%)`,
    pdfInr(params.breakdown.registrationAmount)
  );
  y = drawRow(
    doc,
    y,
    w,
    `GST (${params.breakdown.gstPercent}%)`,
    pdfInr(params.breakdown.gstAmount),
    false,
    true
  );
  y = drawRow(doc, y, w, "Estimated All-In Outlay", pdfInr(params.breakdown.allInTotal), true);
  y = drawRow(doc, y, w, "Refundable Reservation Token", pdfInr(params.breakdown.tokenAmount), true, true);

  y += 22;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(11, 19, 36);
  doc.text("CONSTRUCTION-LINKED PAYMENT SCHEDULE (CLP)", 40, y);
  y += 18;

  for (let i = 0; i < params.breakdown.clpSchedule.length; i++) {
    const m = params.breakdown.clpSchedule[i];
    y = drawRow(
      doc,
      y,
      w,
      `${m.percent}%  -  ${m.stage} (${m.timing})`,
      pdfInr(m.amount),
      false,
      i % 2 === 0
    );
  }

  doc.setFont("helvetica", "italic");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(params.breakdown.stateNote, 40, y + 14);

  drawFooter(doc, w);
  const safeName = (params.unitLabel ?? params.projectName ?? "Estimate")
    .replace(/[^a-zA-Z0-9_-]+/g, "-");
  doc.save(`SKYLINE-Cost-Sheet-${safeName}.pdf`);
}

export async function downloadAllotmentSummaryPdf(params: {
  projectName: string;
  city: string;
  reraId: string;
  builderName: string;
  possessionDate: string;
  startingPrice: number;
  maxPrice: number;
  availableUnits: number;
  totalUnits: number;
}) {
  const { doc, w } = await createBrandedDoc(
    "RERA Project Disclosure Summary",
    `${params.projectName}  |  ${params.city}`
  );

  let y = 136;
  y = drawRow(doc, y, w, "Project Name", params.projectName, true, true);
  y = drawRow(doc, y, w, "City / Market", params.city);
  y = drawRow(doc, y, w, "Verified Developer", params.builderName, false, true);
  y = drawRow(doc, y, w, "RERA Registration ID", params.reraId);
  y = drawRow(doc, y, w, "Target Possession Date", pdfDate(params.possessionDate), false, true);
  y = drawRow(
    doc,
    y,
    w,
    "Price Range",
    `${pdfInr(params.startingPrice)}  to  ${pdfInr(params.maxPrice)}`,
    true
  );
  drawRow(
    doc,
    y,
    w,
    "Inventory Snapshot",
    `${params.availableUnits} Available of ${params.totalUnits} Total Units`,
    false,
    true
  );

  drawFooter(doc, w);
  doc.save(`SKYLINE-RERA-${params.projectName.replace(/[^a-zA-Z0-9_-]+/g, "-")}.pdf`);
}
