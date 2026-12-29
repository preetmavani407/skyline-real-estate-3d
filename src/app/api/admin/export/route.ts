import { NextResponse } from "next/server";
import { SEED_APARTMENTS } from "@/lib/data/seed";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * Mitigate spreadsheet CSV formula injection (Excel / Google Sheets).
 */
function csvCell(value: unknown): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET() {
  const header = [
    "FlatNumber",
    "Project",
    "City",
    "Tower",
    "Floor",
    "BHK",
    "CarpetSqFt",
    "Facing",
    "TotalPriceINR",
    "Status",
  ].join(",");

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role_code")
        .eq("id", user.id)
        .single();
      if (
        !profile ||
        !["super_admin", "admin", "builder", "sales_manager"].includes(profile.role_code)
      ) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      const { data: liveApts, error } = await supabase
        .from("apartments")
        .select(
          "flat_number, floor_number, bhk, carpet_area_sqft, facing, total_price, status, projects(name, city), towers(code)"
        )
        .order("project_id", { ascending: true })
        .order("floor_number", { ascending: true })
        .limit(5000);

      if (!error && liveApts) {
        const rows = liveApts.map((row: Record<string, unknown>) => {
          const project = row.projects as { name?: string; city?: string } | null;
          const tower = row.towers as { code?: string } | null;
          return [
            csvCell(row.flat_number),
            csvCell(project?.name ?? ""),
            csvCell(project?.city ?? ""),
            csvCell(tower?.code ?? ""),
            csvCell(row.floor_number),
            csvCell(row.bhk),
            csvCell(row.carpet_area_sqft),
            csvCell(row.facing),
            csvCell(row.total_price),
            csvCell(row.status),
          ].join(",");
        });
        return new NextResponse([header, ...rows].join("\n"), {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="skyline-inventory-report.csv"',
          },
        });
      }
    }
  }

  const rows = SEED_APARTMENTS.map((a) =>
    [
      csvCell(a.flat_number),
      csvCell(a.project_name),
      csvCell(a.city),
      csvCell(a.tower_code),
      csvCell(a.floor_number),
      csvCell(a.bhk),
      csvCell(a.carpet_area_sqft),
      csvCell(a.facing),
      csvCell(a.total_price),
      csvCell(a.status),
    ].join(",")
  );

  return new NextResponse([header, ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="skyline-inventory-report-sample.csv"',
    },
  });
}
