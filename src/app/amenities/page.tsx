import {
  BellRing,
  Building2,
  Cpu,
  Dumbbell,
  Film,
  Footprints,
  Leaf,
  ShieldCheck,
  Sparkles,
  Trees,
  Waves,
  Zap,
} from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";
import { SEED_AMENITIES } from "@/lib/data/seed";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Waves,
  Building2,
  Dumbbell,
  Zap,
  ShieldCheck,
  Trees,
  BellRing,
  Film,
  Cpu,
  Sparkles,
  Footprints,
  Leaf,
};

export default function AmenitiesPage() {
  return (
    <div>
      <PageHero
        eyebrow="Curated Lifestyle"
        title="World-Class Amenities"
        subtitle="Designed for wellness, recreation, hospitality, smart automation, and net-zero sustainability across every SKYLINE tower."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SEED_AMENITIES.map((a) => {
            const Icon = ICON_MAP[a.icon] ?? Sparkles;
            return (
              <div
                key={a.id}
                className="bg-white rounded-3xl p-7 border border-navy/8 hover:border-gold transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-navy text-gold-light flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-alabaster text-gold-dark">
                    {a.category}
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-navy">{a.name}</h3>
                <p className="text-sm text-[#4A5568] leading-relaxed">{a.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
