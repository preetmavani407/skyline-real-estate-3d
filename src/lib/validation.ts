import { z } from "zod";

export const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^(?:\+?91[\s-]?)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required").max(100),
    email: z.string().trim().email("Enter a valid email address"),
    phone: indianPhoneSchema,
    city: z.string().trim().min(2, "City is required").max(60),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const reserveBookingSchema = z.object({
  apartmentId: z.number().int().positive(),
  paymentPlan: z.enum(["clp", "down_payment", "possession_linked", "full_payment"]),
  customerName: z.string().trim().min(2).max(100),
  customerEmail: z.string().trim().email(),
  customerPhone: indianPhoneSchema,
  coApplicantName: z.string().trim().max(100).optional().or(z.literal("")),
  address: z.string().trim().max(300).optional().or(z.literal("")),
});

export const razorpayOrderSchema = z.object({
  bookingId: z.union([z.number().int().positive(), z.string().min(3)]),
  bookingRef: z.string().trim().min(4),
  paymentType: z.enum(["token", "down_payment", "installment", "full_payment"]),
});

export const razorpayVerifySchema = z.object({
  bookingId: z.union([z.number().int().positive(), z.string().min(1)]),
  bookingRef: z.string().trim().min(4),
  razorpay_order_id: z.string().trim().min(4),
  razorpay_payment_id: z.string().trim().min(4),
  razorpay_signature: z.string().trim().min(16),
  paymentType: z.enum(["token", "down_payment", "installment", "full_payment"]).default("token"),
});

export const siteVisitSchema = z.object({
  projectId: z.number().int().positive(),
  customerName: z.string().trim().min(2, "Name is required").max(100),
  customerPhone: indianPhoneSchema,
  customerEmail: z.string().trim().email("Enter a valid email"),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date"),
  visitSlot: z.enum([
    "10:00 AM",
    "11:30 AM",
    "01:00 PM",
    "03:00 PM",
    "04:30 PM",
    "06:00 PM",
  ]),
  message: z.string().trim().max(500).optional().or(z.literal("")),
});

export const enquirySchema = z.object({
  projectId: z.number().int().positive().optional(),
  apartmentId: z.number().int().positive().optional(),
  fullName: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email"),
  phone: indianPhoneSchema,
  source: z
    .enum(["website", "whatsapp", "project_page", "flat_page", "newsletter", "callback"])
    .default("website"),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
  preferredLanguage: z.enum(["en", "gu", "hi"]).default("en"),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  preferredLanguage: z.enum(["en", "gu", "hi"]).default("en"),
});

export const aiRecommendSchema = z.object({
  budgetMax: z.number().positive().optional(),
  preferredBhk: z.number().int().min(1).max(5).optional(),
  preferredCity: z.string().trim().max(60).optional(),
  facing: z.string().trim().max(30).optional(),
  prompt: z.string().trim().max(400).optional(),
});
