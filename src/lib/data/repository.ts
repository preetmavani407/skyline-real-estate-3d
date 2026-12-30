import {
  SEED_AMENITIES,
  SEED_APARTMENTS,
  SEED_BUILDERS,
  SEED_PROJECTS,
  SEED_TOWERS,
} from "./seed";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Apartment, Project, Tower } from "@/types/database";

export interface CatalogMeta {
  dataSource: "supabase" | "sample";
}

export async function getProjects(): Promise<{
  projects: Project[];
  meta: CatalogMeta;
}> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const [{ data, error }, { data: summaryRows }] = await Promise.all([
          supabase
            .from("projects")
            .select("*, builders(name, rera_registration)")
            .order("featured", { ascending: false }),
          supabase
            .from("project_inventory_summary")
            .select("project_id, total_apartments, available_apartments"),
        ]);
        if (!error && data && data.length > 0) {
          const summaryMap = new Map<
            number,
            { total: number; available: number }
          >();
          for (const s of (summaryRows ?? []) as Array<{
            project_id: number;
            total_apartments: number;
            available_apartments: number;
          }>) {
            summaryMap.set(Number(s.project_id), {
              total: Number(s.total_apartments ?? 0),
              available: Number(s.available_apartments ?? 0),
            });
          }

          const mapped: Project[] = data.map((row: Record<string, unknown>) => {
            const builder = row.builders as { name?: string; rera_registration?: string } | null;
            const id = Number(row.id);
            const liveInv = summaryMap.get(id);
            return {
              id,
              builder_id: Number(row.builder_id),
              builder_name: builder?.name ?? "Verified Builder",
              builder_rera: builder?.rera_registration ?? "",
              slug: String(row.slug),
              name: String(row.name),
              tagline: String(row.tagline ?? ""),
              description: String(row.description),
              property_type: String(row.property_type),
              city: String(row.city),
              locality: String(row.locality),
              state: String(row.state),
              address: String(row.address),
              latitude: Number(row.latitude),
              longitude: Number(row.longitude),
              starting_price: Number(row.starting_price),
              max_price: Number(row.max_price),
              total_towers: Number(row.total_towers),
              total_floors: Number(row.total_floors),
              total_apartments: liveInv?.total ?? 0,
              available_apartments: liveInv?.available ?? 0,
              possession_date: String(row.possession_date),
              rera_id: String(row.rera_id),
              status: row.status as Project["status"],
              featured: Boolean(row.featured),
              collection: String(row.collection ?? "Signature"),
              hero_image_url: String(row.hero_image_url),
              gallery_urls: (row.gallery_urls as string[]) ?? [String(row.hero_image_url)],
              glb_model_url: row.glb_model_url ? String(row.glb_model_url) : undefined,
              construction_progress: Number(row.construction_progress ?? 0),
              construction_updates: (row.construction_updates as Project["construction_updates"]) ?? [],
              amenity_slugs: SEED_AMENITIES.map((a) => a.slug),
            };
          });
          return { projects: mapped, meta: { dataSource: "supabase" } };
        }
      }
    } catch {
      // Fallback transparently to canonical seed catalog if DB unreachable
    }
  }
  return { projects: SEED_PROJECTS, meta: { dataSource: "sample" } };
}

export async function getProjectBySlug(slug: string): Promise<{
  project: Project | null;
  towers: Tower[];
  apartments: Apartment[];
  meta: CatalogMeta;
}> {
  const { projects, meta } = await getProjects();
  const project = projects.find((p) => p.slug === slug) ?? null;
  if (!project) {
    return { project: null, towers: [], apartments: [], meta };
  }
  const towers = SEED_TOWERS.filter((t) => t.project_slug === slug);
  const liveUnits = await getApartmentsLive({ project: slug, limit: 500 });
  const apartments =
    liveUnits.meta.dataSource === "supabase" && liveUnits.data.length > 0
      ? liveUnits.data
      : SEED_APARTMENTS.filter((a) => a.project_slug === slug);
  return { project, towers, apartments, meta };
}

export async function getApartmentsLive(params: {
  q?: string;
  city?: string;
  project?: string;
  tower?: string;
  bhk?: number;
  floor?: number;
  minPrice?: number;
  maxPrice?: number;
  facing?: string;
  status?: string;
  sort?: string;
  page?: number;
  limit?: number;
}): Promise<{
  data: Apartment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  meta: CatalogMeta;
}> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(500, Math.max(1, params.limit ?? 24));
  const start = (page - 1) * limit;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        let query = supabase
          .from("apartments")
          .select(
            "*, projects!inner(slug, name, city, locality), towers!inner(code, name)",
            { count: "exact" }
          );

        if (params.project && params.project !== "all") {
          query = query.eq("projects.slug", params.project);
        }
        if (params.city && params.city !== "all") {
          query = query.ilike("projects.city", params.city);
        }
        if (params.tower && params.tower !== "all") {
          query = query.eq("towers.code", params.tower);
        }
        if (params.bhk && params.bhk > 0) query = query.eq("bhk", params.bhk);
        if (params.floor && params.floor > 0) query = query.eq("floor_number", params.floor);
        if (params.minPrice && params.minPrice > 0) query = query.gte("total_price", params.minPrice);
        if (params.maxPrice && params.maxPrice > 0) query = query.lte("total_price", params.maxPrice);
        if (params.facing && params.facing !== "all") query = query.eq("facing", params.facing);
        if (params.status && params.status !== "all") query = query.eq("status", params.status);
        if (params.q?.trim()) {
          query = query.or(`flat_number.ilike.%${params.q.trim()}%,configuration_label.ilike.%${params.q.trim()}%`);
        }

        if (params.sort === "price_asc") query = query.order("total_price", { ascending: true });
        else if (params.sort === "price_desc") query = query.order("total_price", { ascending: false });
        else if (params.sort === "area_desc") query = query.order("carpet_area_sqft", { ascending: false });
        else if (params.sort === "floor_desc") query = query.order("floor_number", { ascending: false });
        else query = query.order("status", { ascending: true }).order("total_price", { ascending: true });

        const { data, error, count } = await query.range(start, start + limit - 1);
        if (!error && data) {
          const mapped: Apartment[] = data.map((row: Record<string, unknown>) => {
            const p = row.projects as { slug: string; name: string; city: string; locality: string };
            const t = row.towers as { code: string; name: string };
            return {
              id: Number(row.id),
              project_id: Number(row.project_id),
              project_slug: p.slug,
              project_name: p.name,
              city: p.city,
              locality: p.locality,
              tower_id: Number(row.tower_id),
              tower_code: t.code,
              tower_name: t.name,
              floor_number: Number(row.floor_number),
              unit_slot: Number(row.unit_slot),
              flat_number: String(row.flat_number),
              bhk: Number(row.bhk),
              configuration_label: String(row.configuration_label),
              carpet_area_sqft: Number(row.carpet_area_sqft),
              builtup_area_sqft: Number(row.builtup_area_sqft),
              balcony_area_sqft: Number(row.balcony_area_sqft),
              facing: row.facing as Apartment["facing"],
              parking_slots: Number(row.parking_slots),
              base_price: Number(row.base_price),
              floor_rise_charge: Number(row.floor_rise_charge),
              plc_charge: Number(row.plc_charge),
              total_price: Number(row.total_price),
              booking_token_amount: Number(row.booking_token_amount),
              status: row.status as Apartment["status"],
              is_corner_unit: Boolean(row.is_corner_unit),
              highlights: (row.highlights as string[]) ?? [],
              room_config: (row.room_config as Apartment["room_config"]) ?? [],
              images: ["/images/interior-bedroom.jpg", "/images/hero-skyline.jpg"],
            };
          });
          const total = count ?? mapped.length;
          return {
            data: mapped,
            total,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(total / limit)),
            meta: { dataSource: "supabase" },
          };
        }
      }
    } catch {
      // Fallback transparently to canonical seed catalog if Supabase unreachable
    }
  }

  const list = filterApartments(params);
  return {
    data: list.slice(start, start + limit),
    total: list.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(list.length / limit)),
    meta: { dataSource: "sample" },
  };
}

export function getAllCatalogSync() {
  return {
    builders: SEED_BUILDERS,
    amenities: SEED_AMENITIES,
    projects: SEED_PROJECTS,
    towers: SEED_TOWERS,
    apartments: SEED_APARTMENTS,
  };
}

export function getApartmentByIdSync(id: number): Apartment | null {
  return SEED_APARTMENTS.find((a) => a.id === id) ?? null;
}

export function filterApartments(params: {
  q?: string;
  city?: string;
  project?: string;
  tower?: string;
  bhk?: number;
  floor?: number;
  minPrice?: number;
  maxPrice?: number;
  facing?: string;
  status?: string;
  sort?: string;
}): Apartment[] {
  let result = [...SEED_APARTMENTS];

  if (params.q) {
    const q = params.q.toLowerCase();
    result = result.filter(
      (a) =>
        a.project_name.toLowerCase().includes(q) ||
        a.flat_number.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.locality.toLowerCase().includes(q) ||
        a.configuration_label.toLowerCase().includes(q)
    );
  }
  if (params.city && params.city !== "all") {
    result = result.filter((a) => a.city.toLowerCase() === params.city!.toLowerCase());
  }
  if (params.project && params.project !== "all") {
    result = result.filter((a) => a.project_slug === params.project);
  }
  if (params.tower && params.tower !== "all") {
    result = result.filter((a) => a.tower_code === params.tower);
  }
  if (params.bhk && params.bhk > 0) {
    result = result.filter((a) => a.bhk === params.bhk);
  }
  if (params.floor && params.floor > 0) {
    result = result.filter((a) => a.floor_number === params.floor);
  }
  if (params.minPrice && params.minPrice > 0) {
    result = result.filter((a) => a.total_price >= params.minPrice!);
  }
  if (params.maxPrice && params.maxPrice > 0) {
    result = result.filter((a) => a.total_price <= params.maxPrice!);
  }
  if (params.facing && params.facing !== "all") {
    result = result.filter((a) => a.facing === params.facing);
  }
  if (params.status && params.status !== "all") {
    result = result.filter((a) => a.status === params.status);
  }

  switch (params.sort) {
    case "price_asc":
      result.sort((a, b) => a.total_price - b.total_price);
      break;
    case "price_desc":
      result.sort((a, b) => b.total_price - a.total_price);
      break;
    case "area_desc":
      result.sort((a, b) => b.carpet_area_sqft - a.carpet_area_sqft);
      break;
    case "floor_desc":
      result.sort((a, b) => b.floor_number - a.floor_number);
      break;
    default:
      result.sort((a, b) => {
        if (a.status === "available" && b.status !== "available") return -1;
        if (b.status === "available" && a.status !== "available") return 1;
        return a.total_price - b.total_price;
      });
  }

  return result;
}
