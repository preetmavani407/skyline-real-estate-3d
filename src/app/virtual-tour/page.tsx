"use client";

import dynamic from "next/dynamic";
import { PageHero } from "@/components/shared/status-badge";

const VirtualTour360 = dynamic(
  () =>
    import("@/components/3d/virtual-tour-360").then((m) => m.VirtualTour360),
  {
    ssr: false,
    loading: () => (
      <div className="h-140 rounded-3xl bg-navy-deep flex items-center justify-center text-gold-light text-xs">
        Initializing 360° Panoramic Tour…
      </div>
    ),
  }
);

export default function VirtualTourPage() {
  return (
    <div>
      <PageHero
        eyebrow="Panoramic Experience"
        title="Virtual Property Tour"
        subtitle="Explore 360-degree viewpoints across our signature residences, jump between suites via clickable spatial hotspots, or browse gallery renders."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <VirtualTour360 />
      </section>
    </div>
  );
}
