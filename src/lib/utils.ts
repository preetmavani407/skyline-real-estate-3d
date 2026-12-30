import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ApartmentStatus } from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format INR currency cleanly using Indian numbering system (Lakhs / Crores).
 */
export function formatINR(amount: number, compact = false): string {
  if (!Number.isFinite(amount)) return "₹0";
  if (compact) {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(amount % 10000000 === 0 ? 0 : 2)} Cr`;
    }
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(amount % 100000 === 0 ? 0 : 2)} L`;
    }
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format date using Indian locale (DD MMM YYYY).
 */
export function formatIndianDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Validate Indian 10-digit mobile number (optional +91 prefix).
 */
export function isValidIndianPhone(phone: string): boolean {
  return /^(?:\+?91[\s-]?)?[6-9]\d{9}$/.test(phone.trim());
}

/**
 * Build WhatsApp enquiry link for Indian buyers.
 */
export function buildWhatsAppUrl(message: string): string {
  const num =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") ||
    "919825012345";
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

/**
 * Build a WhatsApp follow-up URL targeting a specific Indian buyer phone number.
 */
export function buildLeadWhatsAppUrl(
  phone: string,
  name: string,
  interest: string,
  lang: "en" | "gu" | "hi" = "en"
): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits || "919825012345";
  const templates: Record<"en" | "gu" | "hi", string> = {
    en: `Hello ${name}, greetings from SKYLINE Residences! Thank you for your interest in ${interest}. Would you like a live 3D walkthrough or private site visit this week?`,
    gu: `નમસ્તે ${name}, SKYLINE Residences તરફથી શુભેચ્છાઓ! ${interest} માટેની તમારી પૂછપરછ બદલ આભાર. શું આ અઠવાડિયે 3D વોકથ્રુ કે સાઇટ વિઝિટ ગોઠવીએ?`,
    hi: `नमस्ते ${name}, SKYLINE Residences की ओर से शुभकामनाएं! ${interest} में आपकी रुचि के लिए धन्यवाद। क्या इस सप्ताह लाइव 3D वॉकथ्रू या साइट विज़िट शेड्यूल करें?`,
  };
  return `https://wa.me/${normalized}?text=${encodeURIComponent(templates[lang])}`;
}

export const STATUS_CONFIG: Record<
  ApartmentStatus,
  {
    label: string;
    colorHex: string;
    bgClass: string;
    textClass: string;
    dotClass: string;
    borderClass: string;
  }
> = {
  available: {
    label: "Available",
    colorHex: "#10B981",
    bgClass: "bg-emerald-500/15",
    textClass: "text-emerald-700 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
    borderClass: "border-emerald-500/30",
  },
  booked: {
    label: "Booked",
    colorHex: "#EF4444",
    bgClass: "bg-red-500/15",
    textClass: "text-red-700 dark:text-red-400",
    dotClass: "bg-red-500",
    borderClass: "border-red-500/30",
  },
  sold: {
    label: "Sold",
    colorHex: "#6B7280",
    bgClass: "bg-slate-500/15",
    textClass: "text-slate-700 dark:text-slate-300",
    dotClass: "bg-slate-500",
    borderClass: "border-slate-500/30",
  },
  reserved: {
    label: "Temporarily Reserved",
    colorHex: "#F59E0B",
    bgClass: "bg-amber-500/15",
    textClass: "text-amber-700 dark:text-amber-400",
    dotClass: "bg-amber-500",
    borderClass: "border-amber-500/30",
  },
};

export function calculateEMI(
  principal: number,
  annualRatePercent: number,
  tenureYears: number
) {
  if (principal <= 0 || tenureYears <= 0) {
    return {
      monthlyEmi: 0,
      totalRepayment: 0,
      totalInterest: 0,
      schedule: [] as Array<{
        year: number;
        principalPaid: number;
        interestPaid: number;
        balance: number;
      }>,
    };
  }
  const monthlyRate = annualRatePercent / 12 / 100;
  const n = tenureYears * 12;
  const monthlyEmi =
    monthlyRate === 0
      ? principal / n
      : (principal * monthlyRate * Math.pow(1 + monthlyRate, n)) /
        (Math.pow(1 + monthlyRate, n) - 1);
  const totalRepayment = monthlyEmi * n;
  const totalInterest = totalRepayment - principal;

  const schedule: Array<{
    year: number;
    principalPaid: number;
    interestPaid: number;
    balance: number;
  }> = [];
  let balance = principal;
  for (let y = 1; y <= tenureYears; y++) {
    let yearPrincipal = 0;
    let yearInterest = 0;
    for (let m = 1; m <= 12; m++) {
      const interest = balance * monthlyRate;
      const prin = Math.min(balance, monthlyEmi - interest);
      yearInterest += interest;
      yearPrincipal += prin;
      balance = Math.max(0, balance - prin);
    }
    schedule.push({
      year: y,
      principalPaid: Math.round(yearPrincipal),
      interestPaid: Math.round(yearInterest),
      balance: Math.round(balance),
    });
  }

  return {
    monthlyEmi: Math.round(monthlyEmi),
    totalRepayment: Math.round(totalRepayment),
    totalInterest: Math.round(totalInterest),
    schedule,
  };
}

/**
 * Simple in-memory sliding-window rate limiter for API routes (single-instance).
 * Replace with Upstash Redis for multi-region serverless enforcement.
 */
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  limit = 30,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) ?? []).filter(
    (t) => now - t < windowMs
  );
  if (timestamps.length >= limit) {
    rateBuckets.set(key, timestamps);
    return { allowed: false, remaining: 0 };
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return { allowed: true, remaining: limit - timestamps.length };
}
