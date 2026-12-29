import { NextRequest, NextResponse } from "next/server";
import { getProjects } from "@/lib/data/repository";

export async function GET(req: NextRequest) {
  const { projects, meta } = await getProjects();
  const city = req.nextUrl.searchParams.get("city");
  const status = req.nextUrl.searchParams.get("status");
  const q = req.nextUrl.searchParams.get("q")?.toLowerCase();

  let filtered = projects;
  if (city && city !== "all") {
    filtered = filtered.filter((p) => p.city.toLowerCase() === city.toLowerCase());
  }
  if (status && status !== "all") {
    filtered = filtered.filter((p) => p.status === status);
  }
  if (q) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.rera_id.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({ data: filtered, meta, total: filtered.length });
}
