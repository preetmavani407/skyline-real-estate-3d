import { NextResponse } from "next/server";
import { getIntegrationsStatus } from "@/lib/supabase/env";

export async function GET() {
  const integrations = getIntegrationsStatus();
  return NextResponse.json({
    ok: true,
    brand: "SKYLINE",
    timestamp: new Date().toISOString(),
    integrations,
  });
}
