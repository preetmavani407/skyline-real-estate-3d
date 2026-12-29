"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  Box,
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Grid,
  Layers,
  Maximize,
  Minimize,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useApp } from "@/components/providers/app-providers";

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; onFallback: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onFallback: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onFallback();
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}
import {
  SEED_APARTMENTS,
  SEED_PROJECTS,
  SEED_TOWERS,
} from "@/lib/data/seed";
import { STATUS_CONFIG, cn, formatINR } from "@/lib/utils";
import type { Apartment, Project, Tower } from "@/types/database";
import { StatusBadge } from "@/components/shared/status-badge";

export type ExplorerMode =
  | "full"
  | "exploded"
  | "cutaway"
  | "apartment"
  | "navigation"
  | "availability";

type LightingMood = "twilight" | "daylight" | "golden";
type CameraPreset = "auto" | "iso" | "street" | "top" | "facade";

const LIGHTING_PRESETS: Record<
  LightingMood,
  {
    bg: string;
    fog: string;
    ambient: number;
    hemiSky: string;
    hemiGround: string;
    hemiInt: number;
    sunPos: [number, number, number];
    sunColor: string;
    sunInt: number;
    fillColor: string;
    fillInt: number;
  }
> = {
  twilight: {
    bg: "#081020",
    fog: "#081020",
    ambient: 0.45,
    hemiSky: "#A8C6E8",
    hemiGround: "#1E293B",
    hemiInt: 0.65,
    sunPos: [38, 56, 28],
    sunColor: "#FFF2DC",
    sunInt: 1.9,
    fillColor: "#7CB3E8",
    fillInt: 0.55,
  },
  golden: {
    bg: "#1E1924",
    fog: "#1E1924",
    ambient: 0.5,
    hemiSky: "#FFD3A1",
    hemiGround: "#2C2230",
    hemiInt: 0.72,
    sunPos: [-42, 22, 34],
    sunColor: "#FFB973",
    sunInt: 2.35,
    fillColor: "#A090D4",
    fillInt: 0.45,
  },
  daylight: {
    bg: "#1D324A",
    fog: "#1D324A",
    ambient: 0.72,
    hemiSky: "#DCEBFF",
    hemiGround: "#314259",
    hemiInt: 0.9,
    sunPos: [26, 68, 36],
    sunColor: "#FFFFFF",
    sunInt: 2.2,
    fillColor: "#9EC9F5",
    fillInt: 0.65,
  },
};

const FLOOR_HEIGHT = 2.05;

function CameraRig({
  controlsRef,
  targetPos,
  targetLookAt,
  resetSignal,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  targetPos: THREE.Vector3;
  targetLookAt: THREE.Vector3;
  resetSignal: number;
}) {
  const { camera } = useThree();
  const animating = useRef(true);

  useEffect(() => {
    animating.current = true;
  }, [targetPos.x, targetPos.y, targetPos.z, targetLookAt.x, targetLookAt.y, targetLookAt.z, resetSignal]);

  useFrame((_, delta) => {
    if (!animating.current || !controlsRef.current) return;
    const speed = Math.min(1, delta * 3.5);
    camera.position.lerp(targetPos, speed);
    controlsRef.current.target.lerp(targetLookAt, speed);
    controlsRef.current.update();
    if (
      camera.position.distanceTo(targetPos) < 0.25 &&
      controlsRef.current.target.distanceTo(targetLookAt) < 0.25
    ) {
      animating.current = false;
    }
  });

  return null;
}

function CustomGLBModel({ url }: { url: string }) {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        if (cancelled) return;
        const box = new THREE.Box3().setFromObject(gltf.scene);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 1);
        const scale = 28 / maxDim;
        gltf.scene.scale.setScalar(scale);
        gltf.scene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        setError(null);
        setScene(gltf.scene);
      },
      undefined,
      () => {
        if (!cancelled) setError("Could not parse GLB/GLTF file.");
      }
    );
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (error) {
    return (
      <Html center>
        <div className="px-4 py-2 rounded-xl bg-red-950/90 border border-red-400/50 text-red-100 text-xs">
          {error}
        </div>
      </Html>
    );
  }
  if (!scene) return null;
  return <primitive object={scene} />;
}

function FloorPlate({
  floorNum,
  units,
  mode,
  isSelectedFloor,
  selectedAptId,
  onSelectFloor,
  onSelectApt,
  towerWidth,
  towerDepth,
}: {
  floorNum: number;
  units: Apartment[];
  mode: ExplorerMode;
  isSelectedFloor: boolean;
  selectedAptId: number | null;
  onSelectFloor: (floor: number) => void;
  onSelectApt: (apt: Apartment) => void;
  towerWidth: number;
  towerDepth: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const gap = mode === "exploded" ? 1.45 : mode === "cutaway" && isSelectedFloor ? 0.6 : 0;
  const targetY = 3.2 + (floorNum - 1) * (FLOOR_HEIGHT + gap);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      Math.min(1, delta * 5)
    );
  });

  const hiddenByCutaway = mode === "cutaway" && !isSelectedFloor;
  const dimmed =
    (mode === "navigation" || mode === "apartment") && !isSelectedFloor;

  if (hiddenByCutaway) {
    return null;
  }

  const slotCols = Math.max(2, Math.min(4, units.length));
  const halfW = towerWidth / 2;
  const halfD = towerDepth / 2;

  return (
    <group
      ref={groupRef}
      position={[0, targetY, 0]}
      visible={!hiddenByCutaway || floorNum <= (units[0]?.floor_number ?? 1)}
    >
      {/* Travertine architectural floor slab */}
      <mesh
        receiveShadow
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectFloor(floorNum);
        }}
      >
        <boxGeometry args={[towerWidth + 0.9, 0.24, towerDepth + 0.9]} />
        <meshStandardMaterial
          color={isSelectedFloor ? "#DFC491" : "#E8E0D2"}
          roughness={0.55}
          metalness={isSelectedFloor ? 0.35 : 0.12}
          transparent={dimmed}
          opacity={dimmed ? 0.22 : 1}
        />
      </mesh>

      {/* Core elevator shaft */}
      <mesh position={[0, FLOOR_HEIGHT / 2, 0]} castShadow>
        <boxGeometry args={[towerWidth * 0.24, FLOOR_HEIGHT - 0.12, towerDepth * 0.34]} />
        <meshStandardMaterial
          color="#1E293B"
          roughness={0.75}
          transparent={dimmed}
          opacity={dimmed ? 0.16 : 1}
        />
      </mesh>

      {/* Individual clickable Apartment Modules */}
      {units.map((apt, idx) => {
        const isSelected = apt.id === selectedAptId;
        const statusColor = STATUS_CONFIG[apt.status].colorHex;
        const isAvailabilityHighlight = mode === "availability" || isSelectedFloor || isSelected;

        // Place 2 or 4 apartments symmetrically around the core
        const col = idx % 2;
        const row = slotCols <= 2 ? 0 : Math.floor(idx / 2);
        const modW = towerWidth * 0.44;
        const modD = slotCols <= 2 ? towerDepth * 0.84 : towerDepth * 0.41;
        const x = col === 0 ? -halfW + modW / 2 + 0.2 : halfW - modW / 2 - 0.2;
        const z =
          slotCols <= 2
            ? 0
            : row === 0
              ? halfD - modD / 2 - 0.2
              : -halfD + modD / 2 + 0.2;

        const glassColor = isSelected
          ? "#DFC491"
          : isAvailabilityHighlight
            ? statusColor
            : "#2B4666";

        return (
          <group
            key={apt.id}
            position={[x, FLOOR_HEIGHT / 2, z]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectFloor(floorNum);
              onSelectApt(apt);
            }}
          >
            {/* Apartment Glazed Volume */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[modW, FLOOR_HEIGHT - 0.28, modD]} />
              <meshPhysicalMaterial
                color={glassColor}
                roughness={isAvailabilityHighlight ? 0.3 : 0.14}
                metalness={isAvailabilityHighlight ? 0.2 : 0.65}
                emissive={isSelected ? "#C9A96E" : isAvailabilityHighlight ? statusColor : "#000000"}
                emissiveIntensity={isSelected ? 0.45 : mode === "availability" ? 0.35 : 0.08}
                transparent={dimmed || (mode === "cutaway" && isSelectedFloor)}
                opacity={
                  dimmed
                    ? 0.14
                    : mode === "cutaway" && isSelectedFloor
                      ? 0.72
                      : isAvailabilityHighlight
                        ? 0.9
                        : 0.88
                }
              />
            </mesh>

            {/* Champagne gold balcony projection */}
            <mesh
              position={[
                0,
                -(FLOOR_HEIGHT - 0.48) / 2,
                row === 0 ? modD / 2 + 0.42 : -modD / 2 - 0.42,
              ]}
              castShadow
            >
              <boxGeometry args={[modW * 0.76, 0.14, 0.82]} />
              <meshStandardMaterial
                color="#C9A96E"
                metalness={0.55}
                roughness={0.35}
                transparent={dimmed}
                opacity={dimmed ? 0.18 : 1}
              />
            </mesh>

            {/* Balcony Glass Balustrade */}
            <mesh
              position={[
                0,
                -0.25,
                row === 0 ? modD / 2 + 0.8 : -modD / 2 - 0.8,
              ]}
            >
              <boxGeometry args={[modW * 0.76, 0.55, 0.06]} />
              <meshPhysicalMaterial
                color="#A5C9E8"
                transparent
                opacity={dimmed ? 0.06 : 0.35}
                roughness={0.1}
              />
            </mesh>

            {/* Warm architectural window mullions on outer faces */}
            {!dimmed && !isAvailabilityHighlight && (
              <mesh position={[0, 0, row === 0 ? modD / 2 + 0.02 : -modD / 2 - 0.02]}>
                <boxGeometry args={[modW * 0.88, FLOOR_HEIGHT - 0.55, 0.04]} />
                <meshStandardMaterial
                  color={(floorNum + idx) % 3 === 0 ? "#F6D99F" : "#15263D"}
                  emissive={(floorNum + idx) % 3 === 0 ? "#C9A96E" : "#000000"}
                  emissiveIntensity={(floorNum + idx) % 3 === 0 ? 0.55 : 0}
                  roughness={0.2}
                />
              </mesh>
            )}

            {/* Floating Unit Tag in Cutaway / Apartment mode */}
            {(mode === "cutaway" || mode === "apartment") && isSelectedFloor && (
              <Html
                position={[0, FLOOR_HEIGHT * 0.75, 0]}
                center
                distanceFactor={26}
              >
                <button
                  type="button"
                  onClick={() => onSelectApt(apt)}
                  className={cn(
                    "px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap shadow-xl border backdrop-blur-md transition-transform hover:scale-110",
                    isSelected
                      ? "bg-gold text-navy border-white"
                      : "bg-navy/90 text-white border-white/25"
                  )}
                >
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full mr-1"
                    style={{ backgroundColor: statusColor }}
                  />
                  {apt.flat_number} · {apt.bhk}BHK
                </button>
              </Html>
            )}
          </group>
        );
      })}

      {/* Floor number indicator strip */}
      {(isSelectedFloor || mode === "exploded" || floorNum % 5 === 0) && (
        <Html position={[-towerWidth / 2 - 1.9, 0.1, towerDepth / 2]} center>
          <button
            type="button"
            onClick={() => onSelectFloor(floorNum)}
            className={cn(
              "px-2 py-0.5 rounded-md text-[10px] font-bold tabular-nums border whitespace-nowrap transition-colors",
              isSelectedFloor
                ? "bg-gold text-navy border-gold-light"
                : "bg-navy/80 text-white/80 border-white/15 hover:border-gold"
            )}
          >
            F{String(floorNum).padStart(2, "0")}
          </button>
        </Html>
      )}
    </group>
  );
}

function ArchitecturalTower({
  tower,
  apartments,
  isActiveTower,
  mode,
  selectedFloor,
  selectedAptId,
  onSelectTower,
  onSelectFloor,
  onSelectApt,
}: {
  tower: Tower;
  apartments: Apartment[];
  isActiveTower: boolean;
  mode: ExplorerMode;
  selectedFloor: number;
  selectedAptId: number | null;
  onSelectTower: (code: string) => void;
  onSelectFloor: (floor: number) => void;
  onSelectApt: (apt: Apartment) => void;
}) {
  const towerWidth = 9.2;
  const towerDepth = 7.4;

  const floors = useMemo(() => {
    const grouped = new Map<number, Apartment[]>();
    apartments.forEach((a) => {
      const list = grouped.get(a.floor_number) ?? [];
      list.push(a);
      grouped.set(a.floor_number, list);
    });
    return Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]);
  }, [apartments]);

  const gap = isActiveTower && mode === "exploded" ? 1.45 : 0;
  const crownY = 3.2 + tower.total_floors * (FLOOR_HEIGHT + gap) + 0.5;

  return (
    <group
      position={[tower.position_x, 0, tower.position_z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectTower(tower.code);
      }}
    >
      {/* Grand Entrance Lobby Base */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[towerWidth + 1.8, 3, towerDepth + 1.8]} />
        <meshStandardMaterial color="#182235" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[0, 3.05, 0]} castShadow>
        <boxGeometry args={[towerWidth + 2.2, 0.25, towerDepth + 2.2]} />
        <meshStandardMaterial color="#C9A96E" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Stacked Floors */}
      {floors.map(([floorNum, units]) => (
        <FloorPlate
          key={floorNum}
          floorNum={floorNum}
          units={units}
          mode={isActiveTower ? mode : "full"}
          isSelectedFloor={isActiveTower && selectedFloor === floorNum}
          selectedAptId={selectedAptId}
          onSelectFloor={(f) => {
            onSelectTower(tower.code);
            onSelectFloor(f);
          }}
          onSelectApt={(apt) => {
            onSelectTower(tower.code);
            onSelectApt(apt);
          }}
          towerWidth={towerWidth}
          towerDepth={towerDepth}
        />
      ))}

      {/* Sculpted Sky Crown Pergola */}
      {!(isActiveTower && mode === "cutaway") && (
        <group position={[0, crownY, 0]}>
          <mesh castShadow>
            <boxGeometry args={[towerWidth + 1.3, 0.7, towerDepth + 1.3]} />
            <meshStandardMaterial color="#13203B" roughness={0.4} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[towerWidth + 1.6, 0.16, towerDepth + 1.6]} />
            <meshStandardMaterial
              color="#DFC491"
              emissive="#C9A96E"
              emissiveIntensity={0.3}
              metalness={0.75}
              roughness={0.2}
            />
          </mesh>
          <Html position={[0, 2.2, 0]} center>
            <button
              type="button"
              onClick={() => onSelectTower(tower.code)}
              className={cn(
                "px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider whitespace-nowrap border backdrop-blur-md transition-colors",
                isActiveTower
                  ? "bg-gold text-navy border-white"
                  : "bg-navy/85 text-white border-gold/40 hover:bg-navy-soft"
              )}
            >
              TOWER {tower.code}
            </button>
          </Html>
        </group>
      )}
    </group>
  );
}

function LandscapePodium() {
  const treeCoords: Array<[number, number]> = [
    [-21, 10],
    [-19, -9],
    [-16, 12],
    [16, 12],
    [20, -8],
    [22, 8],
    [0, 14],
    [-5, -13],
    [6, -13],
  ];

  return (
    <group>
      {/* Ground Plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#0F172A" roughness={0.92} />
      </mesh>
      {/* Raised Travertine Podium Deck */}
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <boxGeometry args={[42, 0.5, 28]} />
        <meshStandardMaterial color="#253042" roughness={0.75} metalness={0.12} />
      </mesh>
      {/* Podium Gold Edge Trim */}
      <mesh position={[0, 0.52, 0]}>
        <boxGeometry args={[42.3, 0.08, 28.3]} />
        <meshStandardMaterial color="#C9A96E" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Infinity Podium Swimming Pool */}
      <mesh position={[0, 0.56, 8.6]} receiveShadow>
        <boxGeometry args={[14, 0.08, 5.2]} />
        <meshPhysicalMaterial
          color="#1D8BA8"
          roughness={0.08}
          metalness={0.2}
          emissive="#0C4A6E"
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* Subtle architectural palms / greenery clusters */}
      {treeCoords.map(([x, z], i) => (
        <group key={i} position={[x, 0.5, z]}>
          <mesh position={[0, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.22, 2.8, 7]} />
            <meshStandardMaterial color="#5C4033" roughness={0.9} />
          </mesh>
          <mesh position={[0, 3.2, 0]} castShadow>
            <icosahedronGeometry args={[1.25, 0]} />
            <meshStandardMaterial color="#2D5A45" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function BuildingExplorer3D({
  initialProjectSlug = "skyline-residency",
  initialTowerCode,
  initialFloor,
}: {
  initialProjectSlug?: string;
  initialTowerCode?: string;
  initialFloor?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { t } = useApp();

  const [projectSlug, setProjectSlug] = useState(initialProjectSlug);
  const project: Project =
    SEED_PROJECTS.find((p) => p.slug === projectSlug) ?? SEED_PROJECTS[0];
  const projectTowers = useMemo(
    () => SEED_TOWERS.filter((t) => t.project_slug === project.slug),
    [project.slug]
  );

  const [towerCode, setTowerCode] = useState(
    initialTowerCode || projectTowers[0]?.code || "A"
  );
  const activeTower =
    projectTowers.find((t) => t.code === towerCode) ?? projectTowers[0];

  const [selectedFloor, setSelectedFloor] = useState(initialFloor ?? 6);
  const [selectedApt, setSelectedApt] = useState<Apartment | null>(null);
  const [mode, setMode] = useState<ExplorerMode>("availability");
  const [is2DFallback, setIs2DFallback] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [customGlbUrl, setCustomGlbUrl] = useState<string | null>(null);
  const [lightingMood, setLightingMood] = useState<LightingMood>("twilight");
  const [sunHour, setSunHour] = useState<number>(17.5);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("auto");
  const [liveApts, setLiveApts] = useState<Apartment[] | null>(null);
  const [dataSource, setDataSource] = useState<"supabase" | "sample">("sample");
  const [syncing, setSyncing] = useState(false);
  const [syncNonce, setSyncNonce] = useState(0);

  useEffect(() => {
    let active = true;
    const syncInventory = async () => {
      setSyncing(true);
      try {
        const res = await fetch(
          `/api/apartments?project=${encodeURIComponent(project.slug)}&limit=250`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const json = (await res.json()) as {
          data?: Apartment[];
          meta?: { dataSource?: "supabase" | "sample" };
        };
        if (active && Array.isArray(json.data) && json.data.length > 0) {
          setLiveApts(json.data);
          setDataSource(json.meta?.dataSource === "supabase" ? "supabase" : "sample");
        }
      } catch {
        // Retain current inventory on transient network errors
      } finally {
        if (active) setSyncing(false);
      }
    };
    syncInventory();
    return () => {
      active = false;
    };
  }, [project.slug, syncNonce]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "Escape") setSelectedApt(null);
      else if (e.key === "r" || e.key === "R") {
        setCameraPreset("auto");
        setResetSignal((n) => n + 1);
      } else if (e.key === "ArrowUp") {
        setSelectedFloor((f) => Math.min(activeTower?.total_floors ?? 15, f + 1));
      } else if (e.key === "ArrowDown") {
        setSelectedFloor((f) => Math.max(1, f - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTower?.total_floors]);

  useEffect(() => {
    if (!detectWebGLSupport()) {
      const id = window.setTimeout(() => setIs2DFallback(true), 0);
      return () => window.clearTimeout(id);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    };
  }, [customGlbUrl]);

  const zoomCamera = (factor: number) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = controls.object;
    const offset = cam.position.clone().sub(controls.target);
    const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 10, 95);
    offset.setLength(nextLen);
    cam.position.copy(controls.target).add(offset);
    controls.update();
  };

  const projectApartments = useMemo(() => {
    if (liveApts && liveApts.some((a) => a.project_slug === project.slug)) {
      return liveApts.filter((a) => a.project_slug === project.slug);
    }
    return SEED_APARTMENTS.filter((a) => a.project_slug === project.slug);
  }, [liveApts, project.slug]);

  const activeTowerApartments = useMemo(
    () => projectApartments.filter((a) => a.tower_code === activeTower?.code),
    [projectApartments, activeTower]
  );

  const floorUnits = useMemo(
    () =>
      activeTowerApartments
        .filter((a) => a.floor_number === selectedFloor)
        .sort((a, b) => a.unit_slot - b.unit_slot),
    [activeTowerApartments, selectedFloor]
  );

  const cameraGoal = useMemo(() => {
    const tx = activeTower?.position_x ?? 0;
    const tz = activeTower?.position_z ?? 0;
    const fy = 3.2 + (selectedFloor - 1) * FLOOR_HEIGHT;

    if (cameraPreset === "top") {
      return {
        pos: new THREE.Vector3(tx, 68, tz + 8),
        look: new THREE.Vector3(tx, 8, tz),
      };
    }
    if (cameraPreset === "street") {
      return {
        pos: new THREE.Vector3(tx + 18, 5.5, tz + 36),
        look: new THREE.Vector3(tx, 16, tz),
      };
    }
    if (cameraPreset === "facade") {
      return {
        pos: new THREE.Vector3(tx, 19, tz + 40),
        look: new THREE.Vector3(tx, 16, tz),
      };
    }
    if (cameraPreset === "iso") {
      return {
        pos: new THREE.Vector3(34, 34, 42),
        look: new THREE.Vector3(0, 14, 0),
      };
    }

    if (mode === "exploded") {
      return {
        pos: new THREE.Vector3(tx + 34, 34, tz + 42),
        look: new THREE.Vector3(tx, 22, tz),
      };
    }
    if (mode === "cutaway") {
      return {
        pos: new THREE.Vector3(tx + 16, fy + 16, tz + 18),
        look: new THREE.Vector3(tx, fy + 1, tz),
      };
    }
    if (mode === "apartment") {
      return {
        pos: new THREE.Vector3(tx + 11, fy + 6.5, tz + 13),
        look: new THREE.Vector3(tx, fy + 1, tz),
      };
    }
    if (mode === "navigation") {
      return {
        pos: new THREE.Vector3(tx + 24, fy + 4, tz + 24),
        look: new THREE.Vector3(tx, fy + 1, tz),
      };
    }
    return {
      pos: new THREE.Vector3(28, 28, 44),
      look: new THREE.Vector3(0, 14, 0),
    };
  }, [activeTower, selectedFloor, mode, cameraPreset]);

  const lighting = LIGHTING_PRESETS[lightingMood];

  // Dynamic Sun-Path trajectory from 6:00 AM (East) -> 12:30 PM (Zenith) -> 8:00 PM (West)
  const dynamicSunPos = useMemo<[number, number, number]>(() => {
    const tNorm = (sunHour - 6) / 14; // 0 .. 1
    const angle = tNorm * Math.PI;
    const x = Math.cos(angle) * 62;
    const y = Math.max(10, Math.sin(angle) * 66);
    const z = 24 + Math.sin(angle) * 16;
    return [x, y, z];
  }, [sunHour]);

  const formattedSunTime = useMemo(() => {
    const hrs = Math.floor(sunHour);
    const mins = Math.round((sunHour - hrs) * 60);
    const suffix = hrs >= 12 ? "PM" : "AM";
    const h12 = hrs > 12 ? hrs - 12 : hrs === 0 ? 12 : hrs;
    return `${h12}:${String(mins).padStart(2, "0")} ${suffix}`;
  }, [sunHour]);

  const captureSnapshot = () => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `skyline-${project.slug}-tower-${towerCode}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // ignore snapshot errors if WebGL context is unavailable
    }
  };

  const counts = useMemo(() => {
    const c = { available: 0, booked: 0, sold: 0, reserved: 0 };
    activeTowerApartments.forEach((a) => c[a.status]++);
    return c;
  }, [activeTowerApartments]);

  const handleGlbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    setCustomGlbUrl(URL.createObjectURL(file));
    setIs2DFallback(false);
  };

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

  const MODES: Array<{ id: ExplorerMode; label: string; icon: React.ReactNode }> = [
    { id: "full", label: t.explorer3d.fullBuilding, icon: <Box className="w-3.5 h-3.5" /> },
    { id: "exploded", label: t.explorer3d.explodedView, icon: <Layers className="w-3.5 h-3.5" /> },
    { id: "cutaway", label: t.explorer3d.floorCutaway, icon: <Grid className="w-3.5 h-3.5" /> },
    { id: "apartment", label: t.explorer3d.apartmentView, icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: "navigation", label: t.explorer3d.floorNavigation, icon: <ChevronUp className="w-3.5 h-3.5" /> },
    { id: "availability", label: t.explorer3d.availabilityMode, icon: <Eye className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[calc(100vh-72px)] min-h-170 bg-navy-deep text-white overflow-hidden select-none"
    >
      {/* 3D WebGL Canvas OR 2D Architectural Fallback */}
      {!is2DFallback ? (
        <WebGLErrorBoundary onFallback={() => setIs2DFallback(true)}>
        <Canvas
          shadows
          gl={{ preserveDrawingBuffer: true, antialias: true }}
          dpr={[1, 2]}
          camera={{ position: [28, 28, 44], fov: 42, near: 0.5, far: 260 }}
          className="w-full h-full"
        >
          <color attach="background" args={[lighting.bg]} />
          <fog attach="fog" args={[lighting.fog, 65, 165]} />

          <ambientLight intensity={lighting.ambient} />
          <hemisphereLight args={[lighting.hemiSky, lighting.hemiGround, lighting.hemiInt]} />
          <directionalLight
            position={dynamicSunPos}
            intensity={lighting.sunInt}
            color={lighting.sunColor}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-36}
            shadow-camera-right={36}
            shadow-camera-top={48}
            shadow-camera-bottom={-12}
          />
          <directionalLight position={[-32, 24, -22]} intensity={lighting.fillInt} color={lighting.fillColor} />

          {customGlbUrl ? (
            <CustomGLBModel key={customGlbUrl} url={customGlbUrl} />
          ) : (
            <group>
              <LandscapePodium />
              {projectTowers.map((tower) => (
                <ArchitecturalTower
                  key={tower.id}
                  tower={tower}
                  apartments={projectApartments.filter(
                    (a) => a.tower_code === tower.code
                  )}
                  isActiveTower={tower.code === activeTower?.code}
                  mode={mode}
                  selectedFloor={selectedFloor}
                  selectedAptId={selectedApt?.id ?? null}
                  onSelectTower={(code) => setTowerCode(code)}
                  onSelectFloor={(f) => setSelectedFloor(f)}
                  onSelectApt={(apt) => setSelectedApt(apt)}
                />
              ))}
              <ContactShadows
                position={[0, 0.53, 0]}
                opacity={0.45}
                scale={70}
                blur={2.2}
              />
            </group>
          )}

          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.06}
            maxPolarAngle={Math.PI / 2 - 0.04}
            minDistance={10}
            maxDistance={95}
          />
          <CameraRig
            controlsRef={controlsRef}
            targetPos={cameraGoal.pos}
            targetLookAt={cameraGoal.look}
            resetSignal={resetSignal}
          />
        </Canvas>
        </WebGLErrorBoundary>
      ) : (
        /* Accessible 2D Elevation Fallback Matrix */
        <div className="w-full h-full overflow-auto pt-24 pb-28 px-4 sm:px-8 flex flex-col items-center">
          <div className="max-w-4xl w-full bg-navy border border-gold/25 rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
                  2D Low-Performance Fallback Mode
                </p>
                <h3 className="font-display text-xl font-semibold">
                  {project.name} — {activeTower?.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIs2DFallback(false)}
                className="px-4 py-2 rounded-full bg-gold text-navy text-xs font-semibold"
              >
                Switch to 3D View
              </button>
            </div>
            <div className="space-y-2">
              {Array.from(
                { length: activeTower?.total_floors ?? 15 },
                (_, i) => (activeTower?.total_floors ?? 15) - i
              ).map((floorNum) => {
                const units = activeTowerApartments
                  .filter((a) => a.floor_number === floorNum)
                  .sort((a, b) => a.unit_slot - b.unit_slot);
                return (
                  <div
                    key={floorNum}
                    className={cn(
                      "flex items-center gap-3 p-2 rounded-xl border transition-colors",
                      selectedFloor === floorNum
                        ? "bg-white/8 border-gold/60"
                        : "bg-white/2 border-white/10"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedFloor(floorNum)}
                      className="w-16 text-xs font-bold tabular-nums text-gold-light shrink-0"
                    >
                      Floor {String(floorNum).padStart(2, "0")}
                    </button>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
                      {units.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            setSelectedFloor(floorNum);
                            setSelectedApt(u);
                          }}
                          className="p-2.5 rounded-lg border text-left transition-transform hover:scale-[1.02]"
                          style={{
                            borderColor: STATUS_CONFIG[u.status].colorHex,
                            backgroundColor: `${STATUS_CONFIG[u.status].colorHex}24`,
                          }}
                        >
                          <div className="text-xs font-bold tabular-nums">
                            {u.flat_number}
                          </div>
                          <div className="text-[10px] text-white/80">
                            {u.bhk} BHK · {formatINR(u.total_price, true)}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Top HUD Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 glass-dark px-3.5 py-2 rounded-2xl shadow-xl">
          <select
            value={projectSlug}
            onChange={(e) => {
              const nextSlug = e.target.value;
              setProjectSlug(nextSlug);
              setCustomGlbUrl(null);
              const nextTowers = SEED_TOWERS.filter((t) => t.project_slug === nextSlug);
              if (nextTowers[0]) {
                setTowerCode(nextTowers[0].code);
                setSelectedFloor(Math.min(5, nextTowers[0].total_floors));
                setSelectedApt(null);
              }
            }}
            aria-label="Select project"
            className="bg-transparent text-xs sm:text-sm font-semibold text-white outline-none pr-2 cursor-pointer"
          >
            {SEED_PROJECTS.map((p) => (
              <option key={p.slug} value={p.slug} className="bg-navy text-white">
                {p.name} ({p.city})
              </option>
            ))}
          </select>
          <span className="h-4 w-px bg-white/15" />
          <div className="flex items-center gap-1">
            {projectTowers.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTowerCode(t.code);
                  setSelectedFloor(Math.min(selectedFloor, t.total_floors));
                  setSelectedApt(null);
                }}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors",
                  towerCode === t.code
                    ? "bg-gold text-navy"
                    : "text-white/75 hover:bg-white/10"
                )}
              >
                Tower {t.code}
              </button>
            ))}
          </div>
        </div>

        {/* Utility Actions */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSyncNonce((n) => n + 1)}
            title="Refresh live apartment availability"
            className="glass-dark px-2.5 py-2 rounded-xl text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5 hover:bg-white/10"
          >
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                dataSource === "supabase" ? "bg-emerald-400" : "bg-amber-400"
              )}
            />
            <span className="hidden sm:inline">
              {dataSource === "supabase" ? "Live DB" : "Sample Data"}
            </span>
            <RefreshCw className={cn("w-3 h-3 text-gold-light", syncing && "animate-spin")} />
          </button>
          <div className="hidden md:flex glass-dark p-1 rounded-xl items-center gap-0.5">
            {(
              [
                { id: "twilight" as const, icon: Moon, label: "Twilight" },
                { id: "golden" as const, icon: Sunset, label: "Golden Hour" },
                { id: "daylight" as const, icon: Sun, label: "Midday" },
              ]
            ).map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLightingMood(opt.id)}
                  title={`${opt.label} lighting`}
                  aria-label={`${opt.label} lighting`}
                  className={cn(
                    "p-1.5 rounded-lg transition-colors",
                    lightingMood === opt.id
                      ? "bg-gold text-navy"
                      : "text-white/75 hover:bg-white/10"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
          <label className="cursor-pointer glass-dark px-3 py-2 rounded-xl text-xs font-medium text-gold-light hover:bg-white/10 flex items-center gap-1.5 transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Load GLB</span>
            <input aria-label="Input field"
              type="file"
              accept=".glb,.gltf"
              onChange={handleGlbUpload}
              className="hidden"
            />
          </label>
          {customGlbUrl && (
            <button
              type="button"
              onClick={() => setCustomGlbUrl(null)}
              className="glass-dark px-3 py-2 rounded-xl text-xs text-rose-300 hover:bg-white/10"
            >
              Procedural View
            </button>
          )}
          <button
            type="button"
            onClick={() => setIs2DFallback((v) => !v)}
            className="glass-dark px-3 py-2 rounded-xl text-xs font-medium hover:bg-white/10 transition-colors"
          >
            {is2DFallback ? t.explorer3d.view3d : t.explorer3d.fallback2d}
          </button>
          {!is2DFallback && (
            <>
              <button
                type="button"
                onClick={captureSnapshot}
                aria-label="Download 3D snapshot"
                title="Download 3D PNG Snapshot"
                className="glass-dark p-2 rounded-xl hover:bg-white/10 transition-colors text-gold-light"
              >
                <Camera className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => zoomCamera(0.8)}
                aria-label="Zoom in"
                className="glass-dark p-2 rounded-xl hover:bg-white/10 transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => zoomCamera(1.25)}
                aria-label="Zoom out"
                className="glass-dark p-2 rounded-xl hover:bg-white/10 transition-colors"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setCameraPreset("auto");
              setResetSignal((n) => n + 1);
            }}
            aria-label={t.explorer3d.resetCamera}
            title="Reset camera (R)"
            className="glass-dark p-2 rounded-xl hover:bg-white/10 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            className="glass-dark p-2 rounded-xl hover:bg-white/10 transition-colors"
          >
            {isFullscreen ? (
              <Minimize className="w-4 h-4" />
            ) : (
              <Maximize className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Left Legend & Floor Stepper */}
      <div className="hidden md:flex flex-col gap-3 absolute left-4 top-24 z-20 w-52">
        <div className="glass-dark rounded-2xl p-3.5 space-y-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
            Live Status Legend
          </p>
          {(
            [
              ["available", counts.available],
              ["booked", counts.booked],
              ["sold", counts.sold],
              ["reserved", counts.reserved],
            ] as const
          ).map(([status, count]) => (
            <div key={status} className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-white/85">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: STATUS_CONFIG[status].colorHex }}
                />
                {STATUS_CONFIG[status].label === "Temporarily Reserved"
                  ? "Reserved"
                  : STATUS_CONFIG[status].label}
              </span>
              <span className="font-semibold tabular-nums text-white/70">{count}</span>
            </div>
          ))}
          <p className="text-[10px] text-white/45 pt-2 border-t border-white/10">
            {customGlbUrl
              ? "Viewing uploaded custom GLB model."
              : "Procedural architectural 3D model · Drag to orbit · Click any floor or unit."}
          </p>
        </div>

        {/* Floor Navigator */}
        <div className="glass-dark rounded-2xl p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
              Floor Select
            </span>
            <span className="text-xs font-bold tabular-nums text-gold-light">
              F{String(selectedFloor).padStart(2, "0")} / {activeTower?.total_floors}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mb-2">
            <button
              type="button"
              onClick={() =>
                setSelectedFloor((f) =>
                  Math.min(activeTower?.total_floors ?? 15, f + 1)
                )
              }
              className="flex-1 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedFloor((f) => Math.max(1, f - 1))}
              className="flex-1 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
            {floorUnits.map((apt) => (
              <button
                key={apt.id}
                type="button"
                onClick={() => setSelectedApt(apt)}
                className={cn(
                  "w-full px-2.5 py-2 rounded-lg text-left text-[11px] flex items-center justify-between border transition-colors",
                  selectedApt?.id === apt.id
                    ? "bg-gold/25 border-gold text-white"
                    : "bg-white/5 border-transparent hover:border-white/20 text-white/80"
                )}
              >
                <span className="font-semibold tabular-nums flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: STATUS_CONFIG[apt.status].colorHex }}
                  />
                  {apt.flat_number}
                </span>
                <span className="opacity-75">{apt.bhk} BHK</span>
              </button>
            ))}
          </div>
        </div>
        {/* Architectural Camera Presets */}
        <div className="glass-dark rounded-2xl p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold mb-2">
            Camera Views
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: "iso" as const, label: "Isometric" },
                { id: "street" as const, label: "Street" },
                { id: "facade" as const, label: "Elevation" },
                { id: "top" as const, label: "Top Plan" },
              ]
            ).map((vp) => (
              <button
                key={vp.id}
                type="button"
                onClick={() => {
                  setCameraPreset(vp.id);
                  setResetSignal((n) => n + 1);
                }}
                className={cn(
                  "h-7 rounded-lg text-[10px] font-semibold transition-colors",
                  cameraPreset === vp.id
                    ? "bg-gold text-navy"
                    : "bg-white/8 text-white/80 hover:bg-white/15"
                )}
              >
                {vp.label}
              </button>
            ))}
          </div>
          <p className="text-[9px] text-white/40 mt-2">
            Keys: ↑↓ Floor · R Reset · Esc Close
          </p>
          <div className="mt-3 pt-2.5 border-t border-white/10 space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="uppercase tracking-[0.14em] text-gold font-semibold">Sun Path</span>
              <span className="tabular-nums text-white/80 font-semibold">{formattedSunTime}</span>
            </div>
            <input
              type="range"
              min={6}
              max={20}
              step={0.5}
              value={sunHour}
              onChange={(e) => setSunHour(Number(e.target.value))}
              aria-label="Sun path time of day"
              className="w-full accent-gold h-1.5"
            />
          </div>
        </div>
      </div>

      {/* Right Selected Apartment Inspection Drawer */}
      {selectedApt && (
        <aside className="absolute right-4 top-20 bottom-24 sm:bottom-auto z-30 w-[calc(100%-2rem)] sm:w-80 glass-dark rounded-3xl p-5 shadow-2xl border border-gold/35 overflow-y-auto">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold font-semibold">
                {selectedApt.project_name} · Tower {selectedApt.tower_code}
              </p>
              <h3 className="font-display text-2xl font-semibold tabular-nums mt-0.5">
                {selectedApt.flat_number}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedApt(null)}
              className="p-1.5 rounded-full hover:bg-white/10"
              aria-label="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={selectedApt.status} />
            <span className="text-xs text-white/70">
              Floor {selectedApt.floor_number} · {selectedApt.facing}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 my-4 p-3 rounded-xl bg-white/5 border border-white/10 text-center">
            <div>
              <div className="text-[10px] text-white/55">Config</div>
              <div className="text-xs font-semibold mt-0.5">{selectedApt.bhk} BHK</div>
            </div>
            <div>
              <div className="text-[10px] text-white/55">Carpet</div>
              <div className="text-xs font-semibold tabular-nums mt-0.5">
                {selectedApt.carpet_area_sqft} sf
              </div>
            </div>
            <div>
              <div className="text-[10px] text-white/55">Balcony</div>
              <div className="text-xs font-semibold tabular-nums mt-0.5">
                {selectedApt.balcony_area_sqft} sf
              </div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs mb-4">
            <div className="flex justify-between text-white/70">
              <span>Base Price</span>
              <span className="tabular-nums">{formatINR(selectedApt.base_price)}</span>
            </div>
            <div className="flex justify-between text-white/70">
              <span>Floor Rise</span>
              <span className="tabular-nums">{formatINR(selectedApt.floor_rise_charge)}</span>
            </div>
            {selectedApt.plc_charge > 0 && (
              <div className="flex justify-between text-white/70">
                <span>Corner PLC</span>
                <span className="tabular-nums">{formatINR(selectedApt.plc_charge)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-white/15 font-semibold text-sm text-gold-light">
              <span>Total Unit Value</span>
              <span className="tabular-nums">{formatINR(selectedApt.total_price)}</span>
            </div>
          </div>

          <div className="space-y-2">
            {selectedApt.status === "available" ? (
              <Link
                href={`/booking?apartment=${selectedApt.id}`}
                className="w-full h-11 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-semibold flex items-center justify-center transition-colors"
              >
                Reserve This Unit ({formatINR(selectedApt.booking_token_amount, true)} Token)
              </Link>
            ) : (
              <div className="w-full py-2.5 rounded-full bg-white/10 text-center text-xs text-white/70">
                Currently {STATUS_CONFIG[selectedApt.status].label}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Link
                href={`/flats/${selectedApt.id}`}
                className="h-9 rounded-full border border-white/20 hover:border-gold text-xs font-medium flex items-center justify-center"
              >
                Unit Dossier
              </Link>
              <Link
                href={`/apartment-3d?apartment=${selectedApt.id}`}
                className="h-9 rounded-full border border-white/20 hover:border-gold text-xs font-medium flex items-center justify-center"
              >
                3D Interior
              </Link>
            </div>
          </div>
        </aside>
      )}

      {/* Bottom Mode Switcher Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-1.5rem)] overflow-x-auto">
        <div className="glass-dark rounded-full p-1.5 flex items-center gap-1 shadow-2xl border border-gold/25">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setCameraPreset("auto");
                setMode(m.id);
              }}
              className={cn(
                "px-3 sm:px-3.5 py-2 rounded-full text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all",
                mode === m.id
                  ? "bg-gold text-navy shadow-md"
                  : "text-white/80 hover:bg-white/10"
              )}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
