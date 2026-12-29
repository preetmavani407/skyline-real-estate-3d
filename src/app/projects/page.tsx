import { getProjects } from "@/lib/data/repository";
import { PageHero } from "@/components/shared/status-badge";
import { ProjectCard } from "@/components/shared/project-card";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const { projects, meta } = await getProjects();
  return (
    <div>
      <PageHero
        eyebrow="Architectural Portfolio"
        title="All Residential Projects"
        subtitle="Browse every RERA-registered SKYLINE development across India with live inventory counts, possession timelines, and interactive 3D towers."
      >
        <span className="px-3.5 py-2 rounded-full bg-white/10 border border-white/20 text-[11px] font-medium text-gold-light">
          Source: {meta.dataSource === "supabase" ? "Live Supabase DB" : "Canonical Sample Catalog"}
        </span>
      </PageHero>
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
