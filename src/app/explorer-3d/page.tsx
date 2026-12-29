"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const BuildingExplorer3D = dynamic(
  () =>
    import("@/components/3d/building-explorer-3d").then(
      (m) => m.BuildingExplorer3D
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[calc(100vh-72px)] bg-navy-deep flex flex-col items-center justify-center text-gold-light gap-3">
        <div className="w-10 h-10 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
        <p className="text-xs tracking-[0.2em] uppercase">
          Loading Real-Time 3D Architectural Explorer…
        </p>
      </div>
    ),
  }
);

function ExplorerContent() {
  const sp = useSearchParams();
  return (
    <BuildingExplorer3D
      initialProjectSlug={sp.get("project") ?? "skyline-residency"}
      initialTowerCode={sp.get("tower") ?? undefined}
      initialFloor={sp.get("floor") ? Number(sp.get("floor")) : undefined}
    />
  );
}

export default function Explorer3DPage() {
  return (
    <div className="pt-18 bg-navy-deep">
      <Suspense
        fallback={
          <div className="w-full h-[calc(100vh-72px)] bg-navy-deep" />
        }
      >
        <ExplorerContent />
      </Suspense>
    </div>
  );
}
