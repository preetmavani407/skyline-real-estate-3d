import Link from "next/link";
import { Award, Building2, ShieldCheck, Sparkles } from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";

export default function AboutPage() {
  return (
    <div>
      <PageHero
        eyebrow="Our Story"
        title="Reimagining Indian Luxury Real Estate in 3D"
        subtitle="SKYLINE unites international architectural craft, real-time WebGL visualization, RERA rigor, and bank-grade online booking into one transparent platform."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl font-semibold text-navy">
              Discover. Visualize. Select. Book.
            </h2>
            <p className="text-sm sm:text-base text-[#4A5568] leading-relaxed">
              Buying a home in India shouldn&apos;t rely on static brochures or ambiguous spreadsheets. SKYLINE empowers families, NRIs, and institutional investors to rotate residential towers in 360°, compare exact carpet areas, validate Vastu alignment, inspect live unit statuses, and lock reservations atomically in minutes.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              {[
                { k: "4", v: "Flagship Metro Corridors" },
                { k: "100%", v: "RERA Disclosed Inventory" },
                { k: "3", v: "Languages: EN · ગુ · हि" },
                { k: "24/7", v: "Concierge & Digital Docs" },
              ].map((s) => (
                <div key={s.v} className="p-4 rounded-2xl bg-white border border-navy/8">
                  <div className="font-display text-2xl font-semibold text-gold-dark tabular-nums">{s.k}</div>
                  <div className="text-xs text-[#64748B] mt-0.5">{s.v}</div>
                </div>
              ))}
            </div>
            <Link
              href="/explorer-3d"
              className="inline-flex h-11 px-7 rounded-full bg-navy text-white text-xs font-bold items-center"
            >
              Launch 3D Explorer →
            </Link>
          </div>
          <div className="lg:col-span-6">
            <img
              src="/images/project-aurelia.jpg"
              alt="SKYLINE Architectural Philosophy"
              className="w-full rounded-3xl border border-navy/10 object-cover aspect-4/3"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {[
            { icon: Building2, title: "Design First", desc: "Partnering exclusively with verified architectural developers across India." },
            { icon: Sparkles, title: "Real-Time 3D", desc: "Six interactive building modes plus 3D interiors and 2D fallbacks." },
            { icon: ShieldCheck, title: "Transaction Safety", desc: "Atomic PostgreSQL reservations & server-verified Razorpay checkout." },
            { icon: Award, title: "Transparent Pricing", desc: "Full base price, floor rise, PLC, GST, and stamp duty disclosures." },
          ].map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="bg-white rounded-3xl p-6 border border-navy/8 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-navy text-gold-light flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-navy">{p.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
