"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Box, LayoutGrid } from "lucide-react";
import { SEED_APARTMENTS } from "@/lib/data/seed";
import { cn, formatINR } from "@/lib/utils";

type RoomKey = "overview" | "living" | "bedroom" | "kitchen" | "bathroom" | "balcony";

const ROOM_PRESETS: Record<
  RoomKey,
  {
    label: string;
    dim: string;
    pos: [number, number, number];
    target: [number, number, number];
    note: string;
  }
> = {
  overview: {
    label: "Full Suite",
    dim: "1,420 sq.ft Carpet",
    pos: [14, 13, 15],
    target: [0, 0.5, 0],
    note: "Complete interactive 3D apartment cutaway layout.",
  },
  living: {
    label: "Living Room",
    dim: "19 × 13 ft",
    pos: [2.2, 4.4, 7.2],
    target: [-2.2, 1, 1.5],
    note: "Italian Statuario marble, L-shaped bouclé sofa & twilight deck access.",
  },
  bedroom: {
    label: "Master Bedroom",
    dim: "14 × 12 ft",
    pos: [8.4, 4.2, -1.6],
    target: [3.2, 1, -2.5],
    note: "Fluted walnut feature wall, king bed & floor-to-ceiling corner glass.",
  },
  kitchen: {
    label: "Kitchen",
    dim: "12 × 10 ft",
    pos: [-6.5, 4.6, -5.8],
    target: [-3.2, 1, -2.8],
    note: "Calacatta waterfall island, charcoal cabinetry & concealed brass profile.",
  },
  bathroom: {
    label: "Bathroom",
    dim: "9 × 6.5 ft",
    pos: [1.5, 5.2, -6.5],
    target: [0.5, 0.8, -3.5],
    note: "Walk-in rain shower, floating stone vanity & warm backlit mirror.",
  },
  balcony: {
    label: "Sky Balcony",
    dim: "12 × 6 ft",
    pos: [-2, 3.6, 10.5],
    target: [-1.8, 0.9, 5.2],
    note: "Frameless glass balustrade overlooking the podium infinity pool.",
  },
};

function InteriorCamera({
  preset,
  controlsRef,
}: {
  preset: RoomKey;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(...ROOM_PRESETS[preset].pos), [preset]);
  const targetLook = useMemo(
    () => new THREE.Vector3(...ROOM_PRESETS[preset].target),
    [preset]
  );

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    const s = Math.min(1, delta * 3.5);
    camera.position.lerp(targetPos, s);
    controlsRef.current.target.lerp(targetLook, s);
    controlsRef.current.update();
  });

  return null;
}

function FurnishedSuiteScene({ showLabels }: { showLabels: boolean }) {
  return (
    <group>
      {/* Main Statuario Marble Floor */}
      <mesh receiveShadow position={[0, -0.1, 0]}>
        <boxGeometry args={[12.4, 0.2, 9.6]} />
        <meshStandardMaterial color="#EFECE6" roughness={0.28} metalness={0.08} />
      </mesh>
      {/* Master Bedroom Warm Walnut Floor Zone */}
      <mesh receiveShadow position={[3.3, 0.01, -2.0]}>
        <boxGeometry args={[5.4, 0.04, 5.2]} />
        <meshStandardMaterial color="#8B684C" roughness={0.62} />
      </mesh>
      {/* Balcony Deck Extension */}
      <mesh receiveShadow position={[-1.9, -0.06, 6.0]}>
        <boxGeometry args={[7.8, 0.2, 2.5]} />
        <meshStandardMaterial color="#7C5E44" roughness={0.75} />
      </mesh>
      {/* Balcony Frameless Glass Railing */}
      <mesh position={[-1.9, 0.55, 7.2]}>
        <boxGeometry args={[7.8, 1.05, 0.08]} />
        <meshPhysicalMaterial color="#A8CBE8" transparent opacity={0.32} roughness={0.08} />
      </mesh>

      {/* Exterior & Partition Cutaway Walls (low height for clear visibility) */}
      {[
        { p: [0, 1.35, -4.75], s: [12.4, 2.7, 0.2] },
        { p: [-6.15, 1.35, 0], s: [0.2, 2.7, 9.6] },
        { p: [6.15, 1.35, 0], s: [0.2, 2.7, 9.6] },
        { p: [4.2, 1.35, 4.75], s: [4, 2.7, 0.2] },
        // Bedroom divider
        { p: [0.6, 1.25, -2.2], s: [0.16, 2.5, 4.8] },
        // Kitchen / Bathroom divider
        { p: [-1.8, 1.2, -1.3], s: [3.2, 2.4, 0.14] },
      ].map((w, i) => (
        <mesh key={i} position={w.p as [number, number, number]} castShadow receiveShadow>
          <boxGeometry args={w.s as [number, number, number]} />
          <meshStandardMaterial color="#F5F1E8" roughness={0.8} />
        </mesh>
      ))}

      {/* Living Room Sectional Sofa & Rug */}
      <mesh position={[-2.2, 0.03, 1.8]} receiveShadow>
        <boxGeometry args={[4.4, 0.04, 3.1]} />
        <meshStandardMaterial color="#D8CFC2" roughness={0.95} />
      </mesh>
      <mesh position={[-2.4, 0.42, 0.9]} castShadow>
        <boxGeometry args={[3.4, 0.56, 1.05]} />
        <meshStandardMaterial color="#E6DDD0" roughness={0.88} />
      </mesh>
      <mesh position={[-3.75, 0.42, 2.0]} castShadow>
        <boxGeometry args={[0.95, 0.56, 1.8]} />
        <meshStandardMaterial color="#E6DDD0" roughness={0.88} />
      </mesh>
      {/* Champagne Brass Coffee Table */}
      <mesh position={[-2.1, 0.34, 2.3]} castShadow>
        <boxGeometry args={[1.4, 0.12, 0.95]} />
        <meshStandardMaterial color="#C9A96E" metalness={0.65} roughness={0.25} />
      </mesh>

      {/* Dining Table */}
      <mesh position={[2.8, 0.72, 2.2]} castShadow>
        <boxGeometry args={[2.1, 0.08, 1.15]} />
        <meshStandardMaterial color="#F7F5F0" roughness={0.2} />
      </mesh>
      <mesh position={[2.8, 0.36, 2.2]} castShadow>
        <boxGeometry args={[0.45, 0.68, 0.45]} />
        <meshStandardMaterial color="#9E7F47" metalness={0.55} roughness={0.35} />
      </mesh>

      {/* Master Bedroom King Bed & Headboard */}
      <mesh position={[3.6, 0.42, -2.5]} castShadow>
        <boxGeometry args={[2.2, 0.55, 2.35]} />
        <meshStandardMaterial color="#FAF8F4" roughness={0.9} />
      </mesh>
      <mesh position={[3.6, 0.85, -3.62]} castShadow>
        <boxGeometry args={[2.8, 1.25, 0.16]} />
        <meshStandardMaterial color="#4A3628" roughness={0.7} />
      </mesh>
      {/* Wardrobe */}
      <mesh position={[5.6, 1.15, -2.0]} castShadow>
        <boxGeometry args={[0.7, 2.3, 3.2]} />
        <meshStandardMaterial color="#273245" roughness={0.55} metalness={0.18} />
      </mesh>

      {/* Kitchen Waterfall Island & Matte Charcoal Cabinets */}
      <mesh position={[-3.9, 0.48, -4.15]} castShadow>
        <boxGeometry args={[4.1, 0.95, 0.85]} />
        <meshStandardMaterial color="#1F2937" roughness={0.5} />
      </mesh>
      <mesh position={[-3.6, 0.48, -2.35]} castShadow>
        <boxGeometry args={[2.6, 0.95, 0.95]} />
        <meshStandardMaterial color="#E9E4DC" roughness={0.25} />
      </mesh>

      {/* Bathroom Vanity & Glass Shower */}
      <mesh position={[0.1, 0.42, -4.1]} castShadow>
        <boxGeometry args={[1.2, 0.78, 0.62]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.3} />
      </mesh>
      <mesh position={[-1.0, 1.0, -3.2]}>
        <boxGeometry args={[0.06, 2.0, 1.6]} />
        <meshPhysicalMaterial color="#A8CBE8" transparent opacity={0.35} roughness={0.08} />
      </mesh>

      {/* Balcony Lounge Chairs */}
      <mesh position={[-3.3, 0.35, 6.0]} castShadow>
        <boxGeometry args={[0.9, 0.45, 0.9]} />
        <meshStandardMaterial color="#C9A96E" roughness={0.7} />
      </mesh>
      <mesh position={[-0.6, 0.35, 6.0]} castShadow>
        <boxGeometry args={[0.9, 0.45, 0.9]} />
        <meshStandardMaterial color="#C9A96E" roughness={0.7} />
      </mesh>

      {showLabels &&
        [
          { label: "Living Room · 19×13 ft", p: [-2.2, 2.2, 1.5] },
          { label: "Master Suite · 14×12 ft", p: [3.6, 2.3, -2.2] },
          { label: "Kitchen · 12×10 ft", p: [-3.8, 2.1, -3.0] },
          { label: "Bathroom · 9×6.5 ft", p: [-0.4, 2.1, -3.5] },
          { label: "Sky Balcony · 12×6 ft", p: [-1.9, 1.6, 6.1] },
        ].map((lbl) => (
          <Html key={lbl.label} position={lbl.p as [number, number, number]} center>
            <span className="px-2.5 py-1 rounded-full bg-navy/90 border border-gold/50 text-[10px] font-semibold text-gold-light whitespace-nowrap">
              {lbl.label}
            </span>
          </Html>
        ))}
    </group>
  );
}

export function ApartmentInterior3D({
  apartmentId = 1,
}: {
  apartmentId?: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [room, setRoom] = useState<RoomKey>("overview");
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [showLabels, setShowLabels] = useState(true);
  const apartment =
    SEED_APARTMENTS.find((a) => a.id === apartmentId) ?? SEED_APARTMENTS[0];

  return (
    <div className="bg-navy-deep rounded-3xl overflow-hidden border border-gold/25 shadow-2xl">
      {/* Top Toolbar */}
      <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-semibold">
            Sample Procedural 3D Suite · {apartment.project_name}
          </span>
          <h2 className="font-display text-lg font-semibold text-white">
            {apartment.flat_number} — {apartment.configuration_label} ({formatINR(apartment.total_price, true)})
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className="px-3 py-1.5 rounded-full text-xs border border-white/15 text-white/85 hover:border-gold"
          >
            {showLabels ? "Hide Dimensions" : "Show Dimensions"}
          </button>
          <div className="flex bg-white/5 p-1 rounded-full border border-white/10">
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1",
                viewMode === "3d" ? "bg-gold text-navy" : "text-white/70"
              )}
            >
              <Box className="w-3.5 h-3.5" /> 3D
            </button>
            <button
              type="button"
              onClick={() => setViewMode("2d")}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1",
                viewMode === "2d" ? "bg-gold text-navy" : "text-white/70"
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> 2D Plan
            </button>
          </div>
        </div>
      </div>

      {/* Viewport */}
      <div className="relative h-135 w-full">
        {viewMode === "3d" ? (
          <Canvas shadows dpr={[1, 2]} camera={{ position: [14, 13, 15], fov: 42 }}>
            <color attach="background" args={["#0B1324"]} />
            <ambientLight intensity={0.65} />
            <hemisphereLight args={["#FFF7EB", "#263244", 0.65]} />
            <directionalLight position={[12, 18, 12]} intensity={1.5} color="#FFF0D4" castShadow />
            <pointLight position={[-2, 4, 1]} intensity={18} color="#FFE4B5" distance={16} />
            <FurnishedSuiteScene showLabels={showLabels} />
            <OrbitControls ref={controlsRef} enableDamping maxPolarAngle={Math.PI / 2 - 0.05} minDistance={4} maxDistance={28} />
            <InteriorCamera preset={room} controlsRef={controlsRef} />
          </Canvas>
        ) : (
          <div className="w-full h-full bg-alabaster flex items-center justify-center p-6">
            <svg viewBox="0 0 640 440" className="w-full max-w-2xl rounded-2xl border border-navy/15 bg-white shadow-inner">
              <rect x="40" y="30" width="560" height="300" fill="#FAF8F4" stroke="#0B1324" strokeWidth="6" />
              <rect x="40" y="30" width="180" height="120" fill="#EFECE6" stroke="#0B1324" strokeWidth="2.5" />
              <text x="130" y="88" textAnchor="middle" fill="#0B1324" fontSize="13" fontWeight="700">KITCHEN</text>
              <text x="130" y="106" textAnchor="middle" fill="#64748B" fontSize="11">12 × 10 ft</text>

              <rect x="220" y="30" width="110" height="120" fill="#E8F0F4" stroke="#0B1324" strokeWidth="2.5" />
              <text x="275" y="88" textAnchor="middle" fill="#0B1324" fontSize="12" fontWeight="700">BATHROOM</text>
              <text x="275" y="106" textAnchor="middle" fill="#64748B" fontSize="11">9 × 6.5 ft</text>

              <rect x="330" y="30" width="270" height="190" fill="#F2E7D5" stroke="#0B1324" strokeWidth="2.5" />
              <text x="465" y="120" textAnchor="middle" fill="#0B1324" fontSize="14" fontWeight="700">MASTER BEDROOM</text>
              <text x="465" y="139" textAnchor="middle" fill="#64748B" fontSize="11">14 × 12 ft</text>

              <rect x="40" y="150" width="290" height="180" fill="#FFFFFF" stroke="#0B1324" strokeWidth="2.5" />
              <text x="185" y="238" textAnchor="middle" fill="#0B1324" fontSize="15" fontWeight="700">LIVING & DINING</text>
              <text x="185" y="257" textAnchor="middle" fill="#64748B" fontSize="11">19 × 13 ft</text>

              <rect x="330" y="220" width="270" height="110" fill="#FAF8F4" stroke="#0B1324" strokeWidth="2.5" />
              <text x="465" y="274" textAnchor="middle" fill="#0B1324" fontSize="13" fontWeight="700">DINING FOYER</text>
              <text x="465" y="292" textAnchor="middle" fill="#64748B" fontSize="11">12 × 9 ft</text>

              <rect x="40" y="330" width="360" height="72" fill="#E8DFCE" stroke="#9E7F47" strokeWidth="3" strokeDasharray="6 3" />
              <text x="220" y="368" textAnchor="middle" fill="#70582C" fontSize="13" fontWeight="700">SKY BALCONY · 12 × 6 ft</text>

              <text x="515" y="375" textAnchor="middle" fill="#0B1324" fontSize="11" fontWeight="600">N ↑ · {apartment.facing} Facing</text>
            </svg>
          </div>
        )}

        {/* Active Room Callout */}
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm glass-dark rounded-2xl p-4 text-white">
          <div className="text-[11px] uppercase tracking-[0.18em] text-gold font-semibold">
            {ROOM_PRESETS[room].label} · {ROOM_PRESETS[room].dim}
          </div>
          <p className="text-xs text-white/80 mt-1">{ROOM_PRESETS[room].note}</p>
        </div>
      </div>

      {/* Room Switcher Bar */}
      <div className="p-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(ROOM_PRESETS) as RoomKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setRoom(key);
                setViewMode("3d");
              }}
              className={cn(
                "px-3.5 py-2 rounded-full text-xs font-semibold transition-colors",
                room === key
                  ? "bg-gold text-navy"
                  : "bg-white/5 text-white/80 hover:bg-white/10 border border-white/10"
              )}
            >
              {ROOM_PRESETS[key].label}
            </button>
          ))}
        </div>
        <Link
          href={`/booking?apartment=${apartment.id}`}
          className="px-5 py-2 rounded-full bg-white text-navy hover:bg-gold-light text-xs font-semibold transition-colors"
        >
          Reserve This Layout →
        </Link>
      </div>
    </div>
  );
}
