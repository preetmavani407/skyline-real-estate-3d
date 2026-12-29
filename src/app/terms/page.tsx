import { PageHero } from "@/components/shared/status-badge";

export default function TermsPage() {
  return (
    <div>
      <PageHero
        eyebrow="Legal & Compliance"
        title="Terms and Conditions"
        subtitle="Governing apartment reservations, temporary hold expiry, cancellation rules, payments, and 3D visualization disclosures."
      />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white rounded-3xl p-8 border border-navy/8 space-y-5 text-sm text-[#4A5568] leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-navy">1. Temporary Reservations</h2>
          <p>An initiated reservation holds the selected apartment atomically for 30 minutes pending verified token payment. Expired unpaid holds are automatically released back into public inventory.</p>
          <h2 className="font-display text-xl font-semibold text-navy">2. Authoritative Pricing &amp; Taxes</h2>
          <p>All displayed figures are in Indian Rupees (INR). Statutory GST, stamp duty, and registration estimates shown in calculators are indicative; exact amounts are confirmed in the official Allotment Letter and Agreement for Sale under applicable RERA rules.</p>
          <h2 className="font-display text-xl font-semibold text-navy">3. Payment Verification</h2>
          <p>A booking is only confirmed once the server verifies a Razorpay payment signature or webhook event. Client-side redirect parameters alone never confirm a unit.</p>
          <h2 className="font-display text-xl font-semibold text-navy">4. 3D Visual Representations</h2>
          <p>Procedural 3D building views, sample interior suites, and virtual tours are artistic/representative visualizations. Exact carpet area and specifications are governed solely by sanctioned RERA floor plans.</p>
        </div>
      </section>
    </div>
  );
}
