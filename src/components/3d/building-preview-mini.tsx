"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

function MiniTwinTowers() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.12;
    }
  });

  const renderTower = (x: number, floors: number, z: number) => (
    <group position={[x, 0, z]}>
      {/* Lobby */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <boxGeometry args={[3.4, 1.4, 2.8]} />
        <meshStandardMaterial color="#182235" metalness={0.4} roughness={0.4} />
      </mesh>
      {Array.from({ length: floors }).map((_, i) => {
        const y = 1.6 + i * 0.78;
        const availColor =
          i % 4 === 0 ? "#10B981" : i % 5 === 0 ? "#F59E0B" : i % 7 === 0 ? "#EF4444" : "#274366";
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.15, 0.1, 2.55]} />
              <meshStandardMaterial color="#EAE1D2" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.36, 0]} castShadow>
              <boxGeometry args={[2.8, 0.62, 2.2]} />
              <meshPhysicalMaterial
                color={availColor}
                roughness={0.18}
                metalness={0.55}
                emissive={i % 3 === 0 ? "#C9A96E" : "#000000"}
                emissiveIntensity={i % 3 === 0 ? 0.25 : 0}
              />
            </mesh>
            <mesh position={[0, 0.14, 1.24]}>
              <boxGeometry args={[2.2, 0.06, 0.34]} />
              <meshStandardMaterial color="#C9A96E" metalness={0.65} roughness={0.3} />
            </mesh>
          </group>
        );
      })}
      {/* Roof Crown */}
      <mesh position={[0, 1.7 + floors * 0.78, 0]}>
        <boxGeometry args={[3.35, 0.24, 2.75]} />
        <meshStandardMaterial
          color="#DFC491"
          emissive="#C9A96E"
          emissiveIntensity={0.35}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  );

  return (
    <group ref={groupRef} position={[0, -5.8, 0]}>
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[14, 0.28, 10]} />
        <meshStandardMaterial color="#1E293B" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.08, 3]}>
        <boxGeometry args={[6.4, 0.05, 1.9]} />
        <meshStandardMaterial
          color="#1D8BA8"
          emissive="#0C4A6E"
          emissiveIntensity={0.4}
          roughness={0.1}
        />
      </mesh>
      {renderTower(-2.8, 14, -0.2)}
      {renderTower(2.8, 11, -0.8)}
    </group>
  );
}

export function BuildingPreviewMini() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: "120px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      className="w-full h-full min-h-95 rounded-3xl overflow-hidden bg-navy-deep border border-gold/25 relative"
    >
      <Canvas
        frameloop={inView ? "always" : "demand"}
        shadows
        dpr={[1, 2]}
        camera={{ position: [12, 7.5, 15], fov: 40 }}
      >
        <color attach="background" args={["#070D19"]} />
        <ambientLight intensity={0.5} />
        <hemisphereLight args={["#B8D0EC", "#162032", 0.65]} />
        <directionalLight position={[14, 20, 12]} intensity={1.8} color="#FFF0D4" castShadow />
        <directionalLight position={[-12, 8, -10]} intensity={0.6} color="#6AA9E8" />
        <MiniTwinTowers />
        <OrbitControls enablePan={false} enableZoom={false} maxPolarAngle={Math.PI / 2 - 0.08} />
      </Canvas>
      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full glass-dark text-[11px] font-medium text-gold-light">
        <span className={`w-2 h-2 rounded-full ${inView ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
        {inView ? "Live Procedural WebGL 3D · Drag to Rotate" : "3D Paused Off-Screen"}
      </div>
    </div>
  );
}
