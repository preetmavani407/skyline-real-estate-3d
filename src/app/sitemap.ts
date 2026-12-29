import type { MetadataRoute } from "next";
import { SEED_PROJECTS } from "@/lib/data/seed";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/explore",
    "/projects",
    "/explorer-3d",
    "/towers",
    "/floors",
    "/flats",
    "/floor-plan",
    "/apartment-3d",
    "/virtual-tour",
    "/amenities",
    "/gallery",
    "/compare",
    "/pricing",
    "/emi-calculator",
    "/site-visit",
    "/about",
    "/contact",
    "/faq",
    "/privacy-policy",
    "/terms",
  ];

  const now = new Date();
  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : route === "/explorer-3d" ? 0.95 : 0.75,
    })),
    ...SEED_PROJECTS.map((p) => ({
      url: `${base}/projects/${p.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
  ];
}
