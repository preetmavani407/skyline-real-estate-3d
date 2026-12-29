"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PageHero } from "@/components/shared/status-badge";

const ApartmentInterior3D = dynamic(
  () =>
    import("@/components/3d/apartment-interior-3d").then(
      (m) => m.ApartmentInterior3D
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-150 rounded-3xl bg-navy-deep flex items-center justify-center text-gold-light text-xs">
        Loading 3D Apartment Interior…
      </div>
    ),
  }
);

function InnerViewer() {
  const sp = useSearchParams();
  const aptId = Number(sp.get("apartment") ?? 1);
  return <ApartmentInterior3D apartmentId={Number.isFinite(aptId) ? aptId : 1} />;
}

export default function Apartment3DPage() {
  return (
    <div>
      <PageHero
        eyebrow="Interactive Interiors"
        title="3D Apartment Viewer"
        subtitle="Switch smoothly between Living Room, Master Bedroom, Kitchen, Bathroom, and Sky Balcony — toggle between 3D spatial cutaway and measured 2D architectural floor plans."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Suspense fallback={<div className="h-145 rounded-3xl bg-navy-deep" />}>
          <InnerViewer />
        </Suspense>
      </section>
    </div>
  );
}
