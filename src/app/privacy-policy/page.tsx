import { PageHero } from "@/components/shared/status-badge";

export default function PrivacyPolicyPage() {
  return (
    <div>
      <PageHero
        eyebrow="Legal & Compliance"
        title="Privacy Policy"
        subtitle="Aligned with India's Digital Personal Data Protection (DPDP) Act and secure real estate transaction standards."
      />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-6 text-sm text-[#4A5568] leading-relaxed">
        <div className="bg-white rounded-3xl p-8 border border-navy/8 space-y-5">
          <h2 className="font-display text-xl font-semibold text-navy">1. Data We Collect</h2>
          <p>We collect applicant name, email address, Indian mobile number, preferred language, saved properties, and booking records strictly to fulfill apartment reservations, site visits, and RERA-mandated documentation.</p>
          <h2 className="font-display text-xl font-semibold text-navy">2. Payment &amp; Financial Security</h2>
          <p>SKYLINE never stores credit card numbers, CVVs, or UPI PINs. Online transactions are processed exclusively via Razorpay with server-side order creation and HMAC SHA-256 verification.</p>
          <h2 className="font-display text-xl font-semibold text-navy">3. Access Control &amp; Encryption</h2>
          <p>All persistent customer records reside in Supabase PostgreSQL protected by Row Level Security (RLS), private storage buckets for allotment documents, and audit logs.</p>
          <h2 className="font-display text-xl font-semibold text-navy">4. Your Rights</h2>
          <p>You may request export, correction, or deletion of personal data (subject to statutory RERA/GST retention requirements) by contacting concierge@skyline.in.</p>
        </div>
      </section>
    </div>
  );
}
