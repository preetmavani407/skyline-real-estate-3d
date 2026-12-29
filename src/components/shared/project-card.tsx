"use client";

import Link from "next/link";
import { ArrowUpRight, Box, Building2, Calendar, Heart, MapPin, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/app-providers";
import type { Project } from "@/types/database";
import { cn, formatIndianDate, formatINR } from "@/lib/utils";

export function ProjectCard({ project }: { project: Project }) {
  const { savedProjectSlugs, toggleProjectSave } = useApp();
  const saved = savedProjectSlugs.includes(project.slug);

  const statusLabel: Record<Project["status"], string> = {
    pre_launch: "Pre-Launch",
    under_construction: "Under Construction",
    nearing_possession: "Nearing Possession",
    ready_to_move: "Ready to Move",
  };

  return (
    <article className="group rounded-3xl overflow-hidden bg-white border border-navy/8 shadow-[0_14px_45px_-28px_rgba(11,19,36,0.35)] hover:shadow-[0_28px_70px_-26px_rgba(11,19,36,0.45)] hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="relative aspect-4/3 overflow-hidden bg-navy">
        <img
          src={project.hero_image_url}
          alt={project.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#070D19]/90 via-[#070D19]/15 to-[#070D19]/30" />

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-navy/80 backdrop-blur-md text-[11px] font-semibold text-gold-light border border-gold/35">
            {project.collection}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-md text-[10px] font-semibold text-navy">
              {statusLabel[project.status]}
            </span>
            <button
              type="button"
              onClick={() => toggleProjectSave(project.slug)}
              aria-label={saved ? "Remove saved project" : "Save project"}
              className={cn(
                "w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center border transition-colors",
                saved
                  ? "bg-rose-500 text-white border-rose-400"
                  : "bg-navy/70 text-white/90 border-white/25 hover:border-gold"
              )}
            >
              <Heart className={cn("w-3.5 h-3.5", saved && "fill-current")} />
            </button>
          </div>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-white/80 truncate">
              <MapPin className="w-3.5 h-3.5 text-gold shrink-0" />
              <span className="truncate">{project.locality}, {project.city}</span>
            </div>
            <h3 className="font-display text-xl font-semibold tracking-wide mt-1 truncate">
              {project.name}
            </h3>
          </div>
          <Link
            href={`/explorer-3d?project=${project.slug}`}
            className="h-9 px-3 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <Box className="w-3.5 h-3.5" />
            3D
          </Link>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-[#4A5568]">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-gold-dark" />
              {project.total_towers} Towers · {project.total_floors} Floors
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              RERA
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-navy/8">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#64748B]">
                Starting Price
              </div>
              <div className="font-display text-lg font-semibold text-navy tabular-nums">
                {formatINR(project.starting_price, true)}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#64748B]">
                Live Availability
              </div>
              <div className="text-sm font-semibold text-emerald-700 tabular-nums mt-0.5">
                {project.available_apartments} / {project.total_apartments} units
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#4A5568]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gold-dark" />
              Possession: {formatIndianDate(project.possession_date)}
            </span>
            <span className="text-[10px] font-semibold text-gold-dark tabular-nums">
              {project.construction_progress}% Built
            </span>
          </div>
          <div className="h-1 w-full rounded-full bg-beige overflow-hidden">
            <div
              className="h-full bg-gold rounded-full transition-all duration-700"
              style={{ width: `${project.construction_progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-3 border-t border-navy/8">
          <Link
            href={`/projects/${project.slug}`}
            className="flex-1 h-10 rounded-full bg-navy hover:bg-navy-soft text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            View Dossier
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href={`/flats?project=${project.slug}`}
            className="h-10 px-4 rounded-full border border-navy/15 hover:border-gold text-navy text-xs font-semibold inline-flex items-center justify-center transition-colors"
          >
            Flats
          </Link>
        </div>
      </div>
    </article>
  );
}
