"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";

const ITEMS = [
  { src: "/images/hero-skyline.jpg", title: "SKYLINE RESIDENCY — Twilight Aerial", category: "Exterior" },
  { src: "/images/project-celestia.jpg", title: "SKYLINE CELESTIA — Worli Waterfront", category: "Exterior" },
  { src: "/images/project-aurelia.jpg", title: "SKYLINE AURELIA — GIFT City Courtyard", category: "Exterior" },
  { src: "/images/project-verde.jpg", title: "SKYLINE VERDE — Biophilic Sky Gardens", category: "Lifestyle" },
  { src: "/images/interior-bedroom.jpg", title: "Master Bedroom Suite — Fluted Walnut", category: "Interior" },
];

export default function GalleryPage() {
  const [cat, setCat] = useState("All");
  const [lightbox, setLightbox] = useState<(typeof ITEMS)[number] | null>(null);
  const filtered = cat === "All" ? ITEMS : ITEMS.filter((i) => i.category === cat);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  return (
    <div>
      <PageHero
        eyebrow="Architectural Photography"
        title="Property Gallery"
        subtitle="Explore exterior elevations, curated interiors, and sky terrace perspectives across our flagship Indian developments."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-wrap gap-2">
          {["All", "Exterior", "Interior", "Lifestyle"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`h-9 px-4 rounded-full text-xs font-semibold border ${
                cat === c
                  ? "bg-navy text-gold-light border-navy"
                  : "bg-white text-[#4A5568] border-navy/10"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setLightbox(item)}
              className="group relative aspect-4/3 rounded-3xl overflow-hidden text-left border border-navy/10"
            >
              <img
                src={item.src}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#070D19]/85 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 text-white">
                <div className="text-[10px] uppercase tracking-wider text-gold-light font-semibold">
                  {item.category}
                </div>
                <div className="font-display text-base font-semibold">{item.title}</div>
              </div>
            </button>
          ))}
        </div>

        {lightbox && (
          <div
            className="fixed inset-0 z-50 bg-navy-deep/92 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white"
              aria-label="Close lightbox"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
              <img
                src={lightbox.src}
                alt={lightbox.title}
                className="w-full max-h-[80vh] object-contain rounded-2xl"
              />
              <p className="text-center text-white text-sm mt-3 font-medium">
                {lightbox.title}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
