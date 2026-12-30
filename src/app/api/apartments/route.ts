import { NextRequest, NextResponse } from "next/server";
import { getApartmentsLive } from "@/lib/data/repository";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const result = await getApartmentsLive({
    q: sp.get("q") ?? undefined,
    city: sp.get("city") ?? undefined,
    project: sp.get("project") ?? undefined,
    tower: sp.get("tower") ?? undefined,
    bhk: sp.get("bhk") ? Number(sp.get("bhk")) : undefined,
    floor: sp.get("floor") ? Number(sp.get("floor")) : undefined,
    minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
    maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
    facing: sp.get("facing") ?? undefined,
    status: sp.get("status") ?? undefined,
    sort: sp.get("sort") ?? undefined,
    page: Math.max(1, Number(sp.get("page") ?? 1)),
    limit: Math.min(500, Math.max(1, Number(sp.get("limit") ?? 24))),
  });

  return NextResponse.json(result);
}
