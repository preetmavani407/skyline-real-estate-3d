"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Project } from "@/types/database";
import { formatINR } from "@/lib/utils";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function PropertyMapLeaflet({
  projects,
  activeCity,
  onSelectCity,
}: {
  projects: Project[];
  activeCity: string;
  onSelectCity: (city: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [20.5, 74.5],
      zoom: 5,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      {
        attribution: "&copy; OpenStreetMap &copy; CARTO",
        maxZoom: 18,
      }
    ).addTo(map);

    mapRef.current = map;
    layerGroupRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const bounds: L.LatLngExpression[] = [];

    projects.forEach((p) => {
      const isSelected = activeCity === p.city;
      const pos: L.LatLngExpression = [p.latitude, p.longitude];
      bounds.push(pos);

      const icon = L.divIcon({
        className: "skyline-map-pin",
        html: `<div style="
          transform: translate(-50%, -100%);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 10px;
          border-radius: 999px;
          white-space: nowrap;
          font-size: 11px;
          font-weight: 700;
          background: ${isSelected ? "#C9A96E" : "#0B1324"};
          color: ${isSelected ? "#0B1324" : "#DFC491"};
          border: 1.5px solid ${isSelected ? "#FFFFFF" : "#C9A96E"};
          box-shadow: 0 8px 20px rgba(0,0,0,0.45);
          cursor: pointer;
        ">
          <span>${escapeHtml(p.city)}</span>
          <span style="opacity:0.85;">${escapeHtml(formatINR(p.starting_price, true))}+</span>
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker(pos, { icon }).addTo(group);
      marker.on("click", () => onSelectCity(p.city));
      marker.bindPopup(
        `<div style="font-family:system-ui,sans-serif;min-width:190px;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#9E7F47;font-weight:700;">${escapeHtml(p.locality)}, ${escapeHtml(p.city)}</div>
          <div style="font-size:14px;font-weight:700;color:#0B1324;margin:3px 0;">${escapeHtml(p.name)}</div>
          <div style="font-size:12px;color:#334155;margin-bottom:8px;">From ${escapeHtml(formatINR(p.starting_price, true))} · ${p.available_apartments} available</div>
          <div style="display:flex;gap:6px;">
            <a href="/projects/${encodeURIComponent(p.slug)}" style="flex:1;text-align:center;padding:6px 8px;border-radius:999px;background:#0B1324;color:#fff;font-size:11px;font-weight:600;text-decoration:none;">Dossier</a>
            <a href="/explorer-3d?project=${encodeURIComponent(p.slug)}" style="flex:1;text-align:center;padding:6px 8px;border-radius:999px;background:#C9A96E;color:#0B1324;font-size:11px;font-weight:700;text-decoration:none;">3D View</a>
          </div>
        </div>`
      );
    });

    if (activeCity !== "all") {
      const target = projects.find((p) => p.city === activeCity);
      if (target) {
        map.flyTo([target.latitude, target.longitude], 10, { duration: 0.7 });
        return;
      }
    }

    if (bounds.length > 0) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [46, 46], maxZoom: 6 });
    }
  }, [projects, activeCity, onSelectCity]);

  return (
    <div
      ref={containerRef}
      className="h-64 sm:h-72 w-full rounded-2xl overflow-hidden border border-white/10 bg-navy-deep relative z-0"
    />
  );
}
