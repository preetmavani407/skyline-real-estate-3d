"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  SEED_APARTMENTS,
  SEED_BUILDERS,
  SEED_PROJECTS,
  SEED_TOWERS,
} from "@/lib/data/seed";
import type { Apartment, Project, Tower } from "@/types/database";

export interface LiveBuilderSummary {
  id: number;
  name: string;
  rera_registration: string;
  headquarters_city: string;
}

interface CatalogResponse {
  projects: Project[];
  apartments: Apartment[];
  dataSource: "supabase" | "sample";
}

async function fetchLiveCatalog(): Promise<CatalogResponse> {
  const [projRes, aptRes] = await Promise.all([
    fetch("/api/projects", { cache: "no-store" }),
    fetch("/api/apartments?limit=500", { cache: "no-store" }),
  ]);
  if (!projRes.ok || !aptRes.ok) {
    throw new Error("Catalog API unavailable");
  }
  const projJson = (await projRes.json()) as {
    data?: Project[];
    meta?: { dataSource?: "supabase" | "sample" };
  };
  const aptJson = (await aptRes.json()) as {
    data?: Apartment[];
    meta?: { dataSource?: "supabase" | "sample" };
  };

  const isLive =
    projJson.meta?.dataSource === "supabase" &&
    aptJson.meta?.dataSource === "supabase" &&
    (projJson.data?.length ?? 0) > 0 &&
    (aptJson.data?.length ?? 0) > 0;

  return {
    projects: isLive ? (projJson.data as Project[]) : SEED_PROJECTS,
    apartments: isLive ? (aptJson.data as Apartment[]) : SEED_APARTMENTS,
    dataSource: isLive ? "supabase" : "sample",
  };
}

export function useLiveCatalog() {
  const query = useQuery({
    queryKey: ["skyline-live-catalog"],
    queryFn: fetchLiveCatalog,
    staleTime: 30_000,
    retry: 1,
  });

  const projects = query.data?.projects ?? SEED_PROJECTS;
  const apartments = query.data?.apartments ?? SEED_APARTMENTS;
  const dataSource = query.data?.dataSource ?? "sample";

  const builders = useMemo<LiveBuilderSummary[]>(() => {
    const map = new Map<number, LiveBuilderSummary>();
    for (const p of projects) {
      if (!map.has(p.builder_id)) {
        const seedMatch = SEED_BUILDERS.find(
          (b) => b.name === p.builder_name || b.rera_registration === p.builder_rera
        );
        map.set(p.builder_id, {
          id: p.builder_id,
          name: p.builder_name,
          rera_registration: p.builder_rera,
          headquarters_city: seedMatch?.headquarters_city ?? p.city,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.id - b.id);
  }, [projects]);

  const towers = useMemo<Tower[]>(() => {
    if (dataSource !== "supabase") return SEED_TOWERS;
    const map = new Map<string, Tower>();
    for (const apt of apartments) {
      const key = `${apt.project_slug}:${apt.tower_code}`;
      const existing = map.get(key);
      if (existing) {
        if (apt.floor_number > existing.total_floors) {
          existing.total_floors = apt.floor_number;
        }
        if (apt.unit_slot > existing.units_per_floor) {
          existing.units_per_floor = apt.unit_slot;
        }
      } else {
        const seedTower = SEED_TOWERS.find(
          (t) => t.project_slug === apt.project_slug && t.code === apt.tower_code
        );
        const proj = projects.find((p) => p.slug === apt.project_slug);
        map.set(key, {
          id: apt.tower_id,
          project_id: apt.project_id,
          project_slug: apt.project_slug,
          code: apt.tower_code,
          name: apt.tower_name,
          total_floors: apt.floor_number,
          units_per_floor: apt.unit_slot,
          position_x: seedTower?.position_x ?? 0,
          position_z: seedTower?.position_z ?? 0,
          height_meters: seedTower?.height_meters ?? apt.floor_number * 3.4,
          possession_date: proj?.possession_date ?? seedTower?.possession_date ?? "2027-12-31",
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      `${a.project_slug}:${a.code}`.localeCompare(`${b.project_slug}:${b.code}`)
    );
  }, [dataSource, apartments, projects]);

  return {
    projects,
    apartments,
    towers,
    builders,
    dataSource,
    isLive: dataSource === "supabase",
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
