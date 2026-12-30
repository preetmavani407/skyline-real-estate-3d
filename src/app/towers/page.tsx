import Link from "next/link";
import { Box, Building2, Layers } from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";
import { getApartmentsLive, getProjects } from "@/lib/data/repository";
import { SEED_TOWERS } from "@/lib/data/seed";
import { formatIndianDate, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TowersPage() {
  const [{ projects }, { data: allApartments, meta }] = await Promise.all([
    getProjects(),
    getApartmentsLive({ limit: 500 }),
  ]);

  return (
    <div>
      <PageHero
        eyebrow="Step 2 · Tower Selection"
        title="Select Your Residential Tower"
        subtitle="Compare live availability across every tower before drilling into floor-by-floor elevation stacks or the real-time 3D explorer."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {projects.map((project) => {
          const towers =
            meta.dataSource === "supabase"
              ? Array.from(
                  new Map(
                    allApartments
                      .filter((a) => a.project_slug === project.slug)
                      .map((a) => [
                        a.tower_code,
                        {
                          id: a.tower_id,
                          code: a.tower_code,
                          name: a.tower_name,
                          total_floors: Math.max(
                            ...allApartments
                              .filter((u) => u.project_slug === project.slug && u.tower_code === a.tower_code)
                              .map((u) => u.floor_number)
                          ),
                          units_per_floor: Math.max(
                            ...allApartments
                              .filter((u) => u.project_slug === project.slug && u.tower_code === a.tower_code)
                              .map((u) => u.unit_slot)
                          ),
                          possession_date: project.possession_date,
                        },
                      ])
                  ).values()
                ).sort((a, b) => a.code.localeCompare(b.code))
              : SEED_TOWERS.filter((t) => t.project_slug === project.slug);
          return (
            <div key={project.id} className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">
                    {project.locality}, {project.city}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-navy">
                    {project.name}
                  </h2>
                </div>
                <Link
                  href={`/projects/${project.slug}`}
                  className="text-xs font-semibold text-gold-dark hover:underline"
                >
                  Project Dossier →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {towers.map((t) => {
                  const units = allApartments.filter(
                    (a) => a.project_slug === project.slug && a.tower_code === t.code
                  );
                  const counts = {
                    available: units.filter((u) => u.status === "available").length,
                    booked: units.filter((u) => u.status === "booked").length,
                    sold: units.filter((u) => u.status === "sold").length,
                    reserved: units.filter((u) => u.status === "reserved").length,
                  };
                  const total = Math.max(1, units.length);
                  const minPrice = Math.min(...units.map((u) => u.total_price));

                  return (
                    <div
                      key={t.id}
                      className="bg-white rounded-3xl p-6 border border-navy/8 shadow-sm space-y-5"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-dark">
                            <Building2 className="w-4 h-4" /> Tower {t.code}
                          </div>
                          <h3 className="font-display text-xl font-semibold text-navy mt-1">
                            {t.name}
                          </h3>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            {t.total_floors} Floors · {t.units_per_floor} Units/Floor · Possession {formatIndianDate(t.possession_date)}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] uppercase tracking-wider text-[#64748B]">
                            From
                          </div>
                          <div className="font-display text-lg font-semibold tabular-nums">
                            {formatINR(minPrice, true)}
                          </div>
                        </div>
                      </div>

                      {/* Segmented live status bar */}
                      <div className="space-y-2">
                        <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100">
                          <div
                            className="bg-emerald-500"
                            style={{ width: `${(counts.available / total) * 100}%` }}
                          />
                          <div
                            className="bg-amber-500"
                            style={{ width: `${(counts.reserved / total) * 100}%` }}
                          />
                          <div
                            className="bg-red-500"
                            style={{ width: `${(counts.booked / total) * 100}%` }}
                          />
                          <div
                            className="bg-slate-500"
                            style={{ width: `${(counts.sold / total) * 100}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs text-[#4A5568] tabular-nums">
                          <span><strong className="text-emerald-600">{counts.available}</strong> Available</span>
                          <span><strong className="text-amber-600">{counts.reserved}</strong> Reserved</span>
                          <span><strong className="text-red-600">{counts.booked}</strong> Booked</span>
                          <span><strong className="text-slate-600">{counts.sold}</strong> Sold</span>
                        </div>
                      </div>

                      <div className="flex gap-2.5">
                        <Link
                          href={`/explorer-3d?project=${project.slug}&tower=${t.code}`}
                          className="flex-1 h-10 rounded-full bg-navy hover:bg-navy-soft text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <Box className="w-3.5 h-3.5" /> Explore 3D
                        </Link>
                        <Link
                          href={`/floors?project=${project.slug}&tower=${t.code}`}
                          className="flex-1 h-10 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <Layers className="w-3.5 h-3.5" /> Select Floor
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
