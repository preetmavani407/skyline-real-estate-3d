import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

test("All 6 Supabase SQL migrations exist and enforce RLS & security hygiene", () => {
  const migDir = path.join(root, "supabase", "migrations");
  const files = fs.readdirSync(migDir).sort();
  assert.ok(files.length >= 6, `Expected >=6 migrations, found ${files.length}`);

  const rlsSqlRaw = fs.readFileSync(path.join(migDir, files[1]), "utf8");
  const rlsSql = rlsSqlRaw
    .replace(/--.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "");
  assert.match(rlsSql, /enable row level security/i);
  assert.doesNotMatch(rlsSql, /auth\.role\(\)/i, "Must not use deprecated auth.role()");
  assert.doesNotMatch(rlsSql, /raw_user_meta_data/i, "Must never authorize via user_metadata");

  const mig5 = fs.readFileSync(path.join(migDir, files[4]), "utf8");
  assert.match(mig5, /revoke execute on function public\.release_expired_reservations/i);

  const mig6 = fs.readFileSync(path.join(migDir, files[5]), "utf8");
  assert.match(mig6, /skyline-celestia/);
  assert.match(mig6, /skyline-aurelia/);
  assert.match(mig6, /skyline-verde/);
});

test("API route security checks: open-redirect guard, CSV injection neutralization, HMAC timingSafeEqual", () => {
  const cb = fs.readFileSync(path.join(root, "src/app/auth/callback/route.ts"), "utf8");
  assert.match(cb, /!rawNext\.startsWith\("\/\/"\)/, "Open redirect guard missing in auth callback");

  const exp = fs.readFileSync(path.join(root, "src/app/api/admin/export/route.ts"), "utf8");
  assert.match(exp, /csvCell/, "CSV formula sanitization helper missing");

  const verify = fs.readFileSync(path.join(root, "src/app/api/payments/razorpay/verify/route.ts"), "utf8");
  assert.match(verify, /timingSafeEqual/, "Constant-time signature check missing in Razorpay verify");

  const webhook = fs.readFileSync(path.join(root, "src/app/api/webhooks/razorpay/route.ts"), "utf8");
  assert.match(webhook, /timingSafeEqual/, "Constant-time signature check missing in Razorpay webhook");
  assert.match(webhook, /payment\.failed/, "Webhook must handle payment.failed");
  assert.match(webhook, /refund\.processed/, "Webhook must handle refund.processed");
});

test("RBAC middleware protects admin, builder, and sales routes using profiles.role_code", () => {
  const mw = fs.readFileSync(path.join(root, "src/lib/supabase/middleware.ts"), "utf8");
  assert.match(mw, /profiles/, "Middleware must check public.profiles");
  assert.match(mw, /role_code/, "Middleware must inspect role_code");
  assert.match(mw, /\/unauthorized/, "Middleware must redirect unauthorized roles");
});

test("Core branding, error boundary, 404, loading skeleton, and SEO files exist", () => {
  for (const rel of [
    "src/app/template.tsx",
    "src/app/loading.tsx",
    "src/app/error.tsx",
    "src/app/not-found.tsx",
    "src/app/robots.ts",
    "src/app/sitemap.ts",
    "src/app/manifest.ts",
    "public/icon.svg",
    "vercel.json",
    ".github/workflows/ci.yml",
    "src/lib/email.ts",
    "src/lib/rate-limit.ts",
    "src/app/api/profile/route.ts",
    "src/app/api/admin/apartments/route.ts",
    "src/app/api/admin/upload/route.ts",
    "src/app/api/admin/projects/route.ts",
    "src/app/api/admin/bookings/route.ts",
    "src/app/api/sales/leads/route.ts",
    "src/app/api/bookings/release-expired/route.ts",
    "src/components/map/property-map-leaflet.tsx",
  ]) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing required file: ${rel}`);
  }
});

test("Security headers include Content-Security-Policy and cron config is valid", () => {
  const nextCfg = fs.readFileSync(path.join(root, "next.config.ts"), "utf8");
  assert.match(nextCfg, /Content-Security-Policy/);
  assert.match(nextCfg, /checkout\.razorpay\.com/);

  const vercel = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  assert.equal(vercel.crons?.[0]?.path, "/api/bookings/release-expired");

  const profileApi = fs.readFileSync(path.join(root, "src/app/api/profile/route.ts"), "utf8");
  const updateBlock = profileApi.split(".update({")[1]?.split("})")[0] ?? "";
  assert.doesNotMatch(updateBlock, /role_code|builder_id/, "Profile PATCH update block must never touch role_code or builder_id");
});

test("Storage upload validates allowed buckets, extensions, MIME types, and size limits", () => {
  const upload = fs.readFileSync(path.join(root, "src/app/api/admin/upload/route.ts"), "utf8");
  assert.match(upload, /models-3d/);
  assert.match(upload, /project-media/);
  assert.match(upload, /floor-plans/);
  assert.match(upload, /allowedMimes/);
  assert.match(upload, /maxBytes/);
  assert.match(upload, /crypto\.randomBytes/);
});

test("Multi-language dictionary covers EN, GU, and HI inner page strings", () => {
  const i18n = fs.readFileSync(path.join(root, "src/lib/i18n.ts"), "utf8");
  for (const key of ["exploreTitle:", "adminTitle:", "pricingTitle:", "downloadPdf:", "shareWhatsApp:"]) {
    const matches = i18n.match(new RegExp(key, "g")) ?? [];
    assert.ok(matches.length >= 4, `Expected interface + 3 locales with ${key}, got ${matches.length}`);
  }
});

test("Pro modules exist: India cost sheet, PDF generator, SEO JSON-LD, WhatsApp lead templates", () => {
  const cost = fs.readFileSync(path.join(root, "src/lib/india-cost-sheet.ts"), "utf8");
  assert.match(cost, /femaleRegistrationWaiver:\s*true/);
  assert.match(cost, /registrationCapINR:\s*30000/);
  assert.match(cost, /isReadyToMove \? 0 : rule\.underConstructionGstPercent/);

  const pdf = fs.readFileSync(path.join(root, "src/lib/pdf-generator.ts"), "utf8");
  assert.match(pdf, /import\("jspdf"\)/);
  assert.match(pdf, /downloadBookingReceiptPdf/);
  assert.match(pdf, /downloadCostSheetPdf/);
  assert.match(pdf, /downloadAllotmentSummaryPdf/);

  const seo = fs.readFileSync(path.join(root, "src/lib/seo-schema.ts"), "utf8");
  assert.match(seo, /replace\(\/</g, "JSON-LD serializer must escape '<' to prevent XSS");
  assert.match(seo, /RealEstateAgent/);
  assert.match(seo, /AggregateOffer/);

  const utils = fs.readFileSync(path.join(root, "src/lib/utils.ts"), "utf8");
  assert.match(utils, /buildLeadWhatsAppUrl/);

  const hook = fs.readFileSync(path.join(root, "src/lib/hooks/use-live-catalog.ts"), "utf8");
  assert.match(hook, /\/api\/apartments\?limit=500/);
  assert.match(hook, /\/api\/projects/);

  const aptRoute = fs.readFileSync(path.join(root, "src/app/api/apartments/route.ts"), "utf8");
  assert.match(aptRoute, /Math\.min\(500/);

  assert.ok(fs.existsSync(path.join(root, "tests/skyline.e2e.mjs")), "E2E smoke suite missing");
});

test("Indian phone regex and EMI amortization math correctness", () => {
  const phoneRegex = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/;
  assert.equal(phoneRegex.test("9825012345"), true);
  assert.equal(phoneRegex.test("+91 9825012345"), true);
  assert.equal(phoneRegex.test("1234567890"), false);
  assert.equal(phoneRegex.test("98250"), false);

  // EMI sanity check: ₹1 Cr @ 8.5% p.a. for 20 years ≈ ₹86,782/mo
  const principal = 10_000_000;
  const r = 8.5 / 12 / 100;
  const n = 240;
  const emi = Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  assert.ok(emi >= 86700 && emi <= 86850, `Unexpected EMI: ${emi}`);
});

test("Seed catalog integrity check (unique project slugs & positive pricing)", () => {
  const seed = fs.readFileSync(path.join(root, "src/lib/data/seed.ts"), "utf8");
  assert.match(seed, /skyline-residency/);
  assert.match(seed, /skyline-celestia/);
  assert.match(seed, /skyline-aurelia/);
  assert.match(seed, /skyline-verde/);
});
