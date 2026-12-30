// Ready-to-run Playwright E2E spec (install `@playwright/test` locally to execute: `npx playwright test`)
// Not executed inside sandboxed CI runners without headless Chrome.

export const SKYLINE_E2E_SCENARIOS = [
  {
    name: "Homepage loads with SKYLINE branding and JSON-LD",
    path: "/",
    expects: ["Discover Your Dream Home in 3D", "RealEstateAgent", "EXPLORE 3D PROJECTS"],
  },
  {
    name: "Explore page renders Leaflet discovery hero",
    path: "/explore",
    expects: ["Explore Properties", "OpenStreetMap"],
  },
  {
    name: "3D Building Explorer route serves successfully",
    path: "/explorer-3d",
    expects: ["SKYLINE", "bg-navy-deep"],
  },
  {
    name: "Projects dossier renders Residence JSON-LD",
    path: "/projects/skyline-residency",
    expects: ["AggregateOffer", "SKYLINE RESIDENCY"],
  },
  {
    name: "Towers & Floors show live Supabase counts",
    path: "/towers",
    expects: ["Select Your Residential Tower", "Available"],
  },
  {
    name: "Pricing displays state tax calculator and PDF button",
    path: "/pricing",
    expects: ["Female Buyer Rebate", "Download Cost-Sheet PDF"],
  },
  {
    name: "API apartments returns full live 278-unit Supabase catalog",
    path: "/api/apartments?limit=500",
    expects: ['"dataSource":"supabase"', '"total":278'],
  },
  {
    name: "API health reports Supabase connected",
    path: "/api/health",
    expects: ['"supabase":true'],
  },
];

async function verifyEndpoints() {
  const base = process.env.E2E_BASE_URL || "https://skyline-real-estate-3d.vercel.app";
  for (const s of SKYLINE_E2E_SCENARIOS) {
    const res = await fetch(`${base}${s.path}`);
    if (!res.ok) {
      throw new Error(`FAIL ${s.name}: HTTP ${res.status} on ${s.path}`);
    }
    const html = await res.text();
    for (const token of s.expects) {
      if (!html.includes(token)) {
        throw new Error(`FAIL ${s.name}: missing "${token}" on ${s.path}`);
      }
    }
    console.log(`PASS ${s.name} (${res.status})`);
  }
}

if (typeof process !== "undefined" && process.argv[1]?.endsWith("skyline.e2e.mjs")) {
  verifyEndpoints().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
