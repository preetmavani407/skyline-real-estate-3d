"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Maximize, Minimize, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const TOUR_SCENES = [
  {
    id: "facade",
    title: "Grand Arrival & Facade",
    subtitle: "SKYLINE RESIDENCY · Twilight Panorama",
    image: "/images/hero-skyline.jpg",
    hotspots: [
      { pos: [14, 1, -18] as [number, number, number], label: "Enter Master Suite", target: "bedroom" },
      { pos: [-16, 0, -14] as [number, number, number], label: "View Waterfront Tower", target: "celestia" },
    ],
  },
  {
    id: "bedroom",
    title: "Master Bedroom Suite",
    subtitle: "Fluted Walnut & Corner Skyline Glass",
    image: "/images/interior-bedroom.jpg",
    hotspots: [
      { pos: [-14, 0, -16] as [number, number, number], label: "Return to Exterior", target: "facade" },
      { pos: [15, -1, -14] as [number, number, number], label: "GIFT City Collection", target: "aurelia" },
    ],
  },
  {
    id: "celestia",
    title: "Worli Sea Face Deck",
    subtitle: "SKYLINE CELESTIA · Arabian Sea Views",
    image: "/images/project-celestia.jpg",
    hotspots: [
      { pos: [12, 1, -18] as [number, number, number], label: "View Master Suite", target: "bedroom" },
      { pos: [-15, 0, -14] as [number, number, number], label: "Biophilic Verde Tower", target: "verde" },
    ],
  },
  {
    id: "aurelia",
    title: "Limestone Courtyard",
    subtitle: "SKYLINE AURELIA · GIFT City",
    image: "/images/project-aurelia.jpg",
    hotspots: [
      { pos: [10, 0, -18] as [number, number, number], label: "Back to Flagship", target: "facade" },
    ],
  },
  {
    id: "verde",
    title: "Vertical Forest Lobby",
    subtitle: "SKYLINE VERDE · Indiranagar Bengaluru",
    image: "/images/project-verde.jpg",
    hotspots: [
      { pos: [-12, 0, -18] as [number, number, number], label: "Enter Master Suite", target: "bedroom" },
    ],
  },
];

function PanoramaSphere({
  imageUrl,
  hotspots,
  onNavigate,
}: {
  imageUrl: string;
  hotspots: Array<{ pos: [number, number, number]; label: string; target: string }>;
  onNavigate: (sceneId: string) => void;
}) {
  const texture = useLoader(THREE.TextureLoader, imageUrl);
  texture.colorSpace = THREE.SRGBColorSpace;
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} scale={[-1, 1, 1]}>
        <sphereGeometry args={[45, 60, 40]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} />
      </mesh>
      {hotspots.map((hs) => (
        <Html key={hs.label} position={hs.pos} center>
          <button
            type="button"
            onClick={() => onNavigate(hs.target)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy/90 border border-gold text-white text-xs font-semibold shadow-xl hover:bg-gold hover:text-navy transition-colors whitespace-nowrap"
          >
            <span className="w-2 h-2 rounded-full bg-gold-light animate-ping" />
            {hs.label}
          </button>
        </Html>
      ))}
    </group>
  );
}

export function VirtualTour360() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sceneId, setSceneId] = useState("facade");
  const [tab, setTab] = useState<"tour" | "gallery" | "video">("tour");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const scene = TOUR_SCENES.find((s) => s.id === sceneId) ?? TOUR_SCENES[0];

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="bg-navy-deep rounded-3xl overflow-hidden border border-gold/25 shadow-2xl"
    >
      <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-gold font-semibold">
            Interactive 360° Walkthrough (Sample Panoramic Renders)
          </p>
          <h2 className="font-display text-lg font-semibold text-white">
            {scene.title} — <span className="text-white/65 font-normal text-sm">{scene.subtitle}</span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-white/5 p-1 rounded-full border border-white/10">
            {(["tour", "gallery", "video"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-semibold capitalize",
                  tab === t ? "bg-gold text-navy" : "text-white/75"
                )}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-full border border-white/15 text-white hover:border-gold"
            aria-label="Fullscreen tour"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {tab === "tour" && (
        <div className="relative h-130 w-full">
          <Canvas camera={{ position: [0, 0, 0.1], fov: 72 }}>
            <PanoramaSphere
              imageUrl={scene.image}
              hotspots={scene.hotspots}
              onNavigate={setSceneId}
            />
            <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={-0.35} />
          </Canvas>
          <div className="pointer-events-none absolute top-4 left-4 glass-dark px-3.5 py-1.5 rounded-full text-[11px] text-gold-light">
            Drag 360° to look around · Click hotspots to move
          </div>
        </div>
      )}

      {tab === "gallery" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
          {TOUR_SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSceneId(s.id);
                setTab("tour");
              }}
              className="group relative aspect-16/10 rounded-2xl overflow-hidden border border-white/10 text-left"
            >
              <img
                src={s.image}
                alt={s.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#070D19]/90 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3">
                <div className="text-sm font-semibold text-white">{s.title}</div>
                <div className="text-[11px] text-gold-light">Open in 360° →</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {tab === "video" && (
        <div className="h-115 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center mb-4">
            <PlayCircle className="w-8 h-8 text-gold-light" />
          </div>
          <h3 className="font-display text-xl font-semibold text-white">
            4K Drone & Architectural Film Ready
          </h3>
          <p className="text-sm text-white/65 max-w-md mt-2">
            Connect project video URLs (`projects.video_url` in Supabase Storage)
            to stream guided architectural walkthrough films directly in this theater.
          </p>
          <Link
            href="/explorer-3d"
            className="mt-5 px-5 py-2.5 rounded-full bg-gold text-navy text-xs font-semibold"
          >
            Launch Live 3D Building Explorer Instead
          </Link>
        </div>
      )}

      {/* Room Navigation Strip */}
      <div className="p-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {TOUR_SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSceneId(s.id);
                setTab("tour");
              }}
              className={cn(
                "px-3.5 py-2 rounded-full text-xs font-semibold transition-colors",
                sceneId === s.id
                  ? "bg-gold text-navy"
                  : "bg-white/5 text-white/80 hover:bg-white/10"
              )}
            >
              {s.title}
            </button>
          ))}
        </div>
        <Link
          href="/site-visit"
          className="text-xs font-semibold text-gold-light hover:underline"
        >
          Book Private In-Person Tour →
        </Link>
      </div>
    </div>
  );
}
