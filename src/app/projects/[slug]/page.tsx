import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Box,
  Building2,
  Calendar,
  Compass,
  FileText,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { getProjectBySlug } from "@/lib/data/repository";
import { SEED_AMENITIES } from "@/lib/data/seed";
import { ApartmentCard } from "@/components/shared/apartment-card";
import { buildWhatsAppUrl, formatIndianDate, formatINR } from "@/lib/utils";
import { projectJsonLd, safeJsonLd } from "@/lib/seo-schema";

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { project, towers, apartments } = await getProjectBySlug(slug);
  if (!project) notFound();

  const amenities = SEED_AMENITIES.filter((a) =>
    project.amenity_slugs.includes(a.slug)
  );
  const sampleUnits = apartments.filter((a) => a.status === "available").slice(0, 6);

  return (
    <div className="pt-18 bg-alabaster">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(projectJsonLd(project)) }}
      />
      {/* Hero Banner */}
      <section className="relative h-115 bg-navy-deep text-white overflow-hidden">
        <img
          src={project.hero_image_url}
          alt={project.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#070D19] via-[#070D19]/50 to-[#070D19]/25" />
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-10 relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-gold text-navy text-[11px] font-bold">
              {project.collection}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-semibold inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> RERA: {project.rera_id}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold">
            {project.name}
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-2 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-gold-light" />
            {project.address}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/explorer-3d?project=${project.slug}`}
              className="h-11 px-6 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold inline-flex items-center gap-2"
            >
              <Box className="w-4 h-4" /> Explore in 3D
            </Link>
            <Link
              href={`/virtual-tour`}
              className="h-11 px-5 rounded-full bg-white/10 border border-white/25 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <Compass className="w-4 h-4" /> Virtual Tour
            </Link>
            <Link
              href="/site-visit"
              className="h-11 px-5 rounded-full bg-white/10 border border-white/25 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" /> Book Site Visit
            </Link>
            <a
              href={buildWhatsAppUrl(`Hello SKYLINE, please share brochure & availability for ${project.name}.`)}
              target="_blank"
              rel="noreferrer"
              className="h-11 px-5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { k: formatINR(project.starting_price, true), v: "Starting Price" },
            { k: `${project.total_towers} Towers`, v: `${project.total_floors} Floors Max` },
            { k: `${project.available_apartments} / ${project.total_apartments}`, v: "Available Units" },
            { k: formatIndianDate(project.possession_date), v: "Possession Target" },
            { k: `${project.construction_progress}%`, v: "Construction Complete" },
          ].map((stat) => (
            <div
              key={stat.v}
              className="p-5 rounded-2xl bg-white border border-navy/8"
            >
              <div className="font-display text-xl font-semibold text-navy tabular-nums">
                {stat.k}
              </div>
              <div className="text-xs text-[#64748B] mt-1">{stat.v}</div>
            </div>
          ))}
        </div>

        {/* Overview + Builder Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-3xl p-7 border border-navy/8">
              <h2 className="font-display text-2xl font-semibold text-navy">
                Architectural Overview
              </h2>
              <p className="text-sm text-[#4A5568] leading-relaxed mt-3">
                {project.description}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                {project.gallery_urls.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${project.name} view ${i + 1}`}
                    className="aspect-4/3 rounded-2xl object-cover border border-navy/10"
                  />
                ))}
              </div>
            </div>

            {/* Towers */}
            <div className="bg-white rounded-3xl p-7 border border-navy/8">
              <h2 className="font-display text-2xl font-semibold text-navy mb-5">
                Residential Towers
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {towers.map((t) => {
                  const units = apartments.filter((a) => a.tower_code === t.code);
                  const avail = units.filter((a) => a.status === "available").length;
                  return (
                    <div
                      key={t.id}
                      className="p-5 rounded-2xl bg-alabaster border border-navy/8"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-semibold text-navy">
                          {t.name}
                        </h3>
                        <Building2 className="w-5 h-5 text-gold-dark" />
                      </div>
                      <p className="text-xs text-[#64748B] mt-1">
                        {t.total_floors} Floors · {t.units_per_floor} Units/Floor · {avail} Available
                      </p>
                      <div className="flex gap-2 mt-4">
                        <Link
                          href={`/explorer-3d?project=${project.slug}&tower=${t.code}`}
                          className="flex-1 h-9 rounded-full bg-navy text-white text-xs font-semibold flex items-center justify-center"
                        >
                          3D Tower
                        </Link>
                        <Link
                          href={`/floors?project=${project.slug}&tower=${t.code}`}
                          className="flex-1 h-9 rounded-full border border-navy/20 text-navy text-xs font-semibold flex items-center justify-center"
                        >
                          Floor Matrix
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Construction Updates */}
            <div className="bg-white rounded-3xl p-7 border border-navy/8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-2xl font-semibold text-navy">
                  Construction Milestones
                </h2>
                <span className="text-sm font-bold text-gold-dark tabular-nums">
                  {project.construction_progress}% Complete
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-beige overflow-hidden mb-6">
                <div
                  className="h-full bg-gold rounded-full"
                  style={{ width: `${project.construction_progress}%` }}
                />
              </div>
              <div className="space-y-4">
                {project.construction_updates.map((u) => (
                  <div
                    key={u.title}
                    className="p-4 rounded-2xl bg-alabaster border-l-4 border-gold"
                  >
                    <div className="text-[11px] font-semibold text-gold-dark">
                      {formatIndianDate(u.date)}
                    </div>
                    <div className="text-sm font-semibold text-navy mt-0.5">
                      {u.title}
                    </div>
                    <p className="text-xs text-[#4A5568] mt-1">{u.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-navy text-white rounded-3xl p-6 border border-gold/25 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-gold font-semibold">
                Verified Developer
              </p>
              <h3 className="font-display text-xl font-semibold">
                {project.builder_name}
              </h3>
              <p className="text-xs text-white/70">
                Developer RERA: <strong className="text-white">{project.builder_rera}</strong>
              </p>
              <p className="text-xs text-white/70">
                Project RERA: <strong className="text-white">{project.rera_id}</strong>
              </p>
              <div className="pt-3 border-t border-white/10 space-y-2">
                <Link
                  href="/floor-plan"
                  className="w-full h-10 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4 text-gold-light" /> View Floor Plans & Spec Sheet
                </Link>
                <Link
                  href={`/flats?project=${project.slug}`}
                  className="w-full h-10 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold flex items-center justify-center"
                >
                  View All {apartments.length} Units
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-navy/8">
              <h3 className="font-display text-lg font-semibold text-navy mb-4">
                Key Amenities
              </h3>
              <div className="flex flex-wrap gap-2">
                {amenities.map((a) => (
                  <span
                    key={a.id}
                    className="px-3 py-1.5 rounded-full bg-alabaster border border-navy/8 text-xs font-medium text-navy"
                  >
                    {a.name}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Sample Available Units */}
        <div>
          <div className="flex items-end justify-between mb-6">
            <h2 className="font-display text-2xl font-semibold text-navy">
              Available Residences in {project.name}
            </h2>
            <Link
              href={`/flats?project=${project.slug}`}
              className="text-sm font-semibold text-gold-dark hover:underline"
            >
              See Full Inventory →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {sampleUnits.map((apt) => (
              <ApartmentCard key={apt.id} apartment={apt} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
