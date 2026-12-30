"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { PageHero } from "@/components/shared/status-badge";
import { ApartmentCard } from "@/components/shared/apartment-card";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { useApp } from "@/components/providers/app-providers";

const PropertyMapLeaflet = dynamic(
  () =>
    import("@/components/map/property-map-leaflet").then(
      (m) => m.PropertyMapLeaflet
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 sm:h-72 w-full rounded-2xl border border-white/10 bg-navy-deep flex items-center justify-center text-xs text-gold-light">
        Loading Interactive Map…
      </div>
    ),
  }
);

function ExploreContent() {
  const sp = useSearchParams();
  const { projects, apartments } = useLiveCatalog();
  const { recentlyViewedIds, recentSearches, addRecentSearch, clearRecentSearches } = useApp();

  const [q, setQ] = useState(sp.get("q") ?? "");
  const [city, setCity] = useState(sp.get("city") ?? "all");
  const [bhk, setBhk] = useState(sp.get("bhk") ?? "all");
  const [maxPrice, setMaxPrice] = useState(sp.get("maxPrice") ?? "all");
  const [status, setStatus] = useState("available");
  const [sort, setSort] = useState("recommended");
  const [page, setPage] = useState(1);

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiState, setAiState] = useState<{
    loading: boolean;
    message?: string;
    configured?: boolean;
  }>({ loading: false });

  const filtered = useMemo(() => {
    let list = [...apartments];
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.project_name.toLowerCase().includes(s) ||
          a.flat_number.toLowerCase().includes(s) ||
          a.city.toLowerCase().includes(s) ||
          a.locality.toLowerCase().includes(s) ||
          a.configuration_label.toLowerCase().includes(s)
      );
    }
    if (city !== "all") list = list.filter((a) => a.city === city);
    if (bhk !== "all") list = list.filter((a) => a.bhk === Number(bhk));
    if (maxPrice !== "all") list = list.filter((a) => a.total_price <= Number(maxPrice));
    if (status !== "all") list = list.filter((a) => a.status === status);

    if (sort === "price_asc") list.sort((a, b) => a.total_price - b.total_price);
    else if (sort === "price_desc") list.sort((a, b) => b.total_price - a.total_price);
    else if (sort === "area_desc") list.sort((a, b) => b.carpet_area_sqft - a.carpet_area_sqft);
    else list.sort((a, b) => a.total_price - b.total_price);

    return list;
  }, [apartments, q, city, bhk, maxPrice, status, sort]);

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const askAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiState({ loading: true });
    try {
      const res = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: aiPrompt || "Recommend a sunlit 3 BHK home under 2.5 Cr",
          preferredCity: city !== "all" ? city : undefined,
          preferredBhk: bhk !== "all" ? Number(bhk) : undefined,
          budgetMax: maxPrice !== "all" ? Number(maxPrice) : undefined,
        }),
      });
      const json = (await res.json()) as {
        configured?: boolean;
        message?: string;
        recommendation?: string;
      };
      if (!res.ok || json.configured === false) {
        setAiState({
          loading: false,
          configured: false,
          message:
            json.message ??
            "AI recommendations are currently unavailable (API key not configured on server).",
        });
        return;
      }
      setAiState({
        loading: false,
        configured: true,
        message: json.recommendation,
      });
    } catch {
      setAiState({
        loading: false,
        configured: false,
        message: "Unable to reach recommendation service.",
      });
    }
  };

  const recentlyViewed = recentlyViewedIds
    .map((id) => apartments.find((a) => a.id === id))
    .filter(Boolean)
    .slice(0, 3);

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Global Filter Bar */}
      <div className="bg-white rounded-3xl p-5 border border-navy/8 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 flex items-center h-11 px-3.5 rounded-xl bg-alabaster border border-navy/10">
            <Search className="w-4 h-4 text-gold-dark mr-2 shrink-0" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search flat, project, locality, city..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <select aria-label="Select city"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            className="lg:col-span-2 h-11 px-3 rounded-xl bg-alabaster border border-navy/10 text-sm outline-none"
          >
            <option value="all">All Cities</option>
            <option value="Ahmedabad">Ahmedabad</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Gandhinagar">Gandhinagar</option>
            <option value="Bengaluru">Bengaluru</option>
          </select>
          <select aria-label="Select BHK configuration"
            value={bhk}
            onChange={(e) => {
              setBhk(e.target.value);
              setPage(1);
            }}
            className="lg:col-span-1 h-11 px-2.5 rounded-xl bg-alabaster border border-navy/10 text-sm outline-none"
          >
            <option value="all">BHK</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
          </select>
          <select aria-label="Select maximum budget"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="lg:col-span-2 h-11 px-3 rounded-xl bg-alabaster border border-navy/10 text-sm outline-none"
          >
            <option value="all">Any Budget</option>
            <option value="12000000">≤ ₹1.2 Cr</option>
            <option value="20000000">≤ ₹2 Cr</option>
            <option value="40000000">≤ ₹4 Cr</option>
            <option value="80000000">≤ ₹8 Cr</option>
          </select>
          <select aria-label="Select status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="lg:col-span-1 h-11 px-2.5 rounded-xl bg-alabaster border border-navy/10 text-sm outline-none"
          >
            <option value="all">All</option>
            <option value="available">Available</option>
            <option value="reserved">Reserved</option>
            <option value="booked">Booked</option>
            <option value="sold">Sold</option>
          </select>
          <select aria-label="Sort results"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="lg:col-span-2 h-11 px-3 rounded-xl bg-alabaster border border-navy/10 text-sm outline-none"
          >
            <option value="recommended">Recommended</option>
            <option value="price_asc">Lowest Price</option>
            <option value="price_desc">Highest Price</option>
            <option value="area_desc">Largest Carpet Area</option>
          </select>
        </div>

        {/* Search Suggestions & Recent Searches */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#64748B]">Quick suggestions:</span>
          {[
            { label: "Ahmedabad 3 BHK", apply: () => { setCity("Ahmedabad"); setBhk("3"); setPage(1); addRecentSearch("Ahmedabad 3 BHK"); } },
            { label: "Mumbai Sea View", apply: () => { setCity("Mumbai"); setBhk("all"); setPage(1); addRecentSearch("Mumbai Sea View"); } },
            { label: "GIFT City Homes", apply: () => { setCity("Gandhinagar"); setBhk("all"); setPage(1); addRecentSearch("GIFT City Homes"); } },
            { label: "Ready to Move Bengaluru", apply: () => { setCity("Bengaluru"); setBhk("all"); setPage(1); addRecentSearch("Bengaluru Ready"); } },
            { label: "Reset All", apply: () => { setQ(""); setCity("all"); setBhk("all"); setMaxPrice("all"); setStatus("available"); setPage(1); } },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.apply}
              className="px-3 py-1 rounded-full bg-alabaster border border-navy/10 hover:border-gold text-navy font-medium"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs pt-2 border-t border-navy/6">
            <span className="text-gold-dark font-semibold">Recent:</span>
            {recentSearches.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setQ(item);
                  setPage(1);
                }}
                className="px-2.5 py-1 rounded-full bg-gold/12 text-navy hover:bg-gold/25"
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-[11px] text-[#64748B] hover:text-navy underline ml-1"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Map Discovery + AI Concierge Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-navy text-white rounded-3xl p-6 border border-gold/25 relative overflow-hidden">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold font-semibold">
                Live OpenStreetMap Discovery
              </p>
              <h3 className="font-display text-lg font-semibold">
                Active Luxury Corridors (India)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setCity("all");
                setPage(1);
              }}
              className="text-[11px] text-gold-light hover:underline"
            >
              {city === "all" ? "Click a pin to filter" : "Reset All India"}
            </button>
          </div>
          <PropertyMapLeaflet
            projects={projects}
            activeCity={city}
            onSelectCity={(c) => {
              setCity(c);
              setPage(1);
            }}
          />
          <p className="text-[10px] text-white/45 mt-2">
            Interactive Leaflet + OpenStreetMap / CARTO Dark tiles (zero API key required). Drag, zoom, and click pins for instant dossiers &amp; 3D links.
          </p>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-navy/8 flex flex-col justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-gold-dark font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Smart AI Advisor
            </div>
            <h3 className="font-display text-lg font-semibold text-navy mt-1">
              Personalized Property Suggestions
            </h3>
            <p className="text-xs text-[#64748B] mt-1">
              Connect `AI_PROVIDER` (`gemini` or `openai`) and `AI_API_KEY` on the server to activate live AI matching.
            </p>
          </div>
          <form onSubmit={askAi} className="space-y-3">
            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              rows={3}
              placeholder="e.g., East-facing 3 BHK in Ahmedabad under ₹2 Cr with large balcony..."
              className="w-full p-3 rounded-2xl bg-alabaster border border-navy/10 text-xs outline-none focus:border-gold"
            />
            <button
              type="submit"
              disabled={aiState.loading}
              className="w-full h-10 rounded-full bg-navy hover:bg-navy-soft text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {aiState.loading ? "Checking AI Service..." : "Get AI Recommendation"}
            </button>
          </form>
          {aiState.message && (
            <div
              className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                aiState.configured
                  ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                  : "bg-amber-50 text-amber-900 border border-amber-200"
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>{aiState.message}</p>
            </div>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[#4A5568]">
          Showing <strong className="text-navy tabular-nums">{paged.length}</strong> of{" "}
          <strong className="text-navy tabular-nums">{filtered.length}</strong> matching residences
        </p>
        <Link
          href="/explorer-3d"
          className="text-xs font-semibold text-gold-dark hover:underline"
        >
          Visualize Availability in 3D →
        </Link>
      </div>

      {paged.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-navy/8">
          <p className="font-display text-lg font-semibold text-navy">
            No apartments match your current filters.
          </p>
          <p className="text-sm text-[#64748B] mt-1">
            Try raising your budget or switching status to &ldquo;All&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {paged.map((apt) => (
            <ApartmentCard key={apt.id} apartment={apt} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 h-9 rounded-full border border-navy/15 text-xs font-semibold disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs font-medium text-[#4A5568] px-3 tabular-nums">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 h-9 rounded-full border border-navy/15 text-xs font-semibold disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <div className="pt-8 border-t border-navy/10">
          <h3 className="font-display text-xl font-semibold text-navy mb-4">
            Recently Viewed Residences
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recentlyViewed.map((apt) => (
              <ApartmentCard key={apt!.id} apartment={apt!} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  const { t } = useApp();
  return (
    <div>
      <PageHero
        eyebrow={t.pages.exploreEyebrow}
        title={t.pages.exploreTitle}
        subtitle={t.pages.exploreSubtitle}
      />
      <Suspense fallback={<div className="p-16 text-center text-sm">Loading catalog…</div>}>
        <ExploreContent />
      </Suspense>
    </div>
  );
}
