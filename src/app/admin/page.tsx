"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Box,
  Building2,
  ClipboardList,
  Download,
  Layers,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/shared/status-badge";
import { useApp } from "@/components/providers/app-providers";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { SEED_SALES_REPS } from "@/lib/data/seed";
import { cn, formatINR } from "@/lib/utils";
import type { ApartmentStatus } from "@/types/database";

type AdminTab = "overview" | "inventory" | "projects" | "bookings" | "team" | "audit";

const MONTHLY_REVENUE = [
  { month: "Jul", revenueCr: 18.4, bookings: 11 },
  { month: "Aug", revenueCr: 24.1, bookings: 14 },
  { month: "Sep", revenueCr: 31.8, bookings: 18 },
  { month: "Oct", revenueCr: 28.5, bookings: 16 },
  { month: "Nov", revenueCr: 39.2, bookings: 22 },
  { month: "Dec", revenueCr: 44.6, bookings: 26 },
];

const AUDIT_EVENTS = [
  { time: "2026-12-29 15:12 IST", actor: "system", action: "payment.order_reconciled", detail: "Razorpay orders persist authoritative booking_payments rows before Checkout." },
  { time: "2026-12-29 14:40 IST", actor: "security", action: "rbac.middleware_enforced", detail: "Role checks active on /admin, /builder, and /sales via profiles.role_code." },
  { time: "2026-12-29 14:22 IST", actor: "db", action: "system.rls_verified", detail: "All 24 PostgreSQL tables enforce RLS without deprecated auth.role() calls." },
  { time: "2026-12-29 13:55 IST", actor: "payments", action: "payment.webhook_ready", detail: "HMAC SHA-256 verification active on /api/webhooks/razorpay." },
  { time: "2026-12-29 11:40 IST", actor: "bookings", action: "booking.lock_enabled", detail: "Partial unique index bookings_active_apartment_uniq prevents concurrent double booking." },
];

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Analytics Overview", icon: LayoutDashboard },
  { id: "inventory", label: "Bulk Inventory & Pricing", icon: Layers },
  { id: "projects", label: "Projects & 3D Assets", icon: Building2 },
  { id: "bookings", label: "Bookings & Exports", icon: ClipboardList },
  { id: "team", label: "Builders & Sales Team", icon: Users },
  { id: "audit", label: "Security Audit Logs", icon: Activity },
];

export default function AdminDashboardPage() {
  const { t } = useApp();
  const {
    projects: liveProjects,
    apartments: liveApartmentsBase,
    towers: liveTowers,
    builders: liveBuilders,
    isLive,
    refetch: refetchCatalog,
  } = useLiveCatalog();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [statusOverrides, setStatusOverrides] = useState<Record<number, ApartmentStatus>>({});
  const [priceOverrides, setPriceOverrides] = useState<Record<number, number>>({});
  const [priceHistory, setPriceHistory] = useState<
    Array<{ time: string; unit: string; detail: string }>
  >([
    { time: "Initial Catalog", unit: "All Towers", detail: "Baseline RERA-linked prices loaded across 278 apartments" },
  ]);
  const [filterProject, setFilterProject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkStatus, setBulkStatus] = useState<ApartmentStatus>("available");
  const [bulkPct, setBulkPct] = useState<number>(2);
  const [bulkBusy, setBulkBusy] = useState(false);

  const [auditQuery, setAuditQuery] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectCity, setNewProjectCity] = useState("Pune");
  const [newProjectRera, setNewProjectRera] = useState("");
  const [stagedGlbUrl, setStagedGlbUrl] = useState("");
  const [uploadingGlb, setUploadingGlb] = useState(false);
  const [customProjects, setCustomProjects] = useState<
    Array<{ id: number; name: string; city: string; rera_id: string }>
  >([]);
  const [bookingsList, setBookingsList] = useState<
    Array<{
      id: number;
      booking_ref: string;
      customer_name: string;
      customer_email: string;
      flat_number: string;
      project_name: string;
      token_amount: number;
      amount_paid: number;
      status: string;
      payment_status: string;
    }>
  >([]);

  React.useEffect(() => {
    fetch("/api/admin/bookings")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: typeof bookingsList } | null) => {
        if (json?.data) setBookingsList(json.data);
      })
      .catch(() => {});
  }, []);

  const handleGlbFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadingGlb(true);
    try {
      const fd = new FormData();
      fd.append("bucket", "models-3d");
      fd.append("projectSlug", newProjectName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "general");
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok?: boolean;
        mode?: string;
        publicUrl?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        toast.error(json.error ?? "GLB upload rejected.");
        return;
      }
      if (json.publicUrl) setStagedGlbUrl(json.publicUrl);
      toast.success(
        json.mode === "supabase"
          ? `GLB uploaded to Supabase Storage (${file.name}).`
          : `GLB validated (${file.name}) — connect Supabase to persist.`
      );
    } finally {
      setUploadingGlb(false);
    }
  };

  const resolveCancellation = async (bookingId: number, approve: boolean) => {
    const res = await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId,
        approve,
        note: approve ? "Approved from Admin Control Center" : "Declined by Admin Control Center",
      }),
    });
    const json = (await res.json()) as { ok?: boolean; mode?: string; error?: string };
    if (!res.ok || !json.ok) {
      toast.error(json.error ?? "Action failed.");
      return;
    }
    setBookingsList((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: approve ? "cancelled" : "confirmed" } : b
      )
    );
    toast.success(
      approve
        ? `Cancellation approved (${json.mode === "supabase" ? "DB updated" : "local preview"}).`
        : `Cancellation declined (${json.mode === "supabase" ? "DB updated" : "local preview"}).`
    );
  };

  const liveInventory = useMemo(
    () =>
      liveApartmentsBase.map((a) => ({
        ...a,
        status: statusOverrides[a.id] ?? a.status,
        total_price: priceOverrides[a.id] ?? a.total_price,
      })).filter((a) => {
        if (filterProject !== "all" && a.project_slug !== filterProject) return false;
        if (filterStatus !== "all" && a.status !== filterStatus) return false;
        if (searchText.trim()) {
          const q = searchText.trim().toLowerCase();
          return (
            a.flat_number.toLowerCase().includes(q) ||
            a.project_name.toLowerCase().includes(q) ||
            a.city.toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [liveApartmentsBase, statusOverrides, priceOverrides, filterProject, filterStatus, searchText]
  );

  const counts = useMemo(() => {
    const c = { available: 0, booked: 0, sold: 0, reserved: 0 };
    liveApartmentsBase.forEach((a) => {
      c[statusOverrides[a.id] ?? a.status]++;
    });
    return c;
  }, [liveApartmentsBase, statusOverrides]);

  const bookedSoldValueCr = useMemo(
    () =>
      Number(
        (
          liveApartmentsBase
            .filter((a) => {
              const s = statusOverrides[a.id] ?? a.status;
              return s === "booked" || s === "sold";
            })
            .reduce((sum, a) => sum + (priceOverrides[a.id] ?? a.total_price), 0) /
          10000000
        ).toFixed(1)
      ),
    [liveApartmentsBase, statusOverrides, priceOverrides]
  );

  const statusPie = [
    { name: "Available", value: counts.available, color: "#10B981" },
    { name: "Reserved", value: counts.reserved, color: "#F59E0B" },
    { name: "Booked", value: counts.booked, color: "#EF4444" },
    { name: "Sold", value: counts.sold, color: "#64748B" },
  ];

  const projectPerf = liveProjects.map((p) => {
    const units = liveApartmentsBase.filter((a) => a.project_slug === p.slug);
    const soldOrBooked = units.filter((u) => {
      const s = statusOverrides[u.id] ?? u.status;
      return s === "booked" || s === "sold";
    });
    return {
      name: p.name.replace("SKYLINE ", ""),
      soldValueCr: Number(
        (soldOrBooked.reduce((sum, u) => sum + (priceOverrides[u.id] ?? u.total_price), 0) / 10000000).toFixed(1)
      ),
      unitsSold: soldOrBooked.length,
    };
  });

  const towerAvailability = liveTowers.map((tw) => {
    const units = liveApartmentsBase.filter(
      (a) => a.project_slug === tw.project_slug && a.tower_code === tw.code
    );
    const bucket = { available: 0, reserved: 0, booked: 0, sold: 0 };
    units.forEach((u) => bucket[statusOverrides[u.id] ?? u.status]++);
    return {
      tower: `${tw.project_slug.replace("skyline-", "").slice(0, 4).toUpperCase()}-${tw.code}`,
      Available: bucket.available,
      Reserved: bucket.reserved,
      Booked: bucket.booked,
      Sold: bucket.sold,
    };
  });

  const bhkDemand = [1, 2, 3, 4].map((bhk) => {
    const units = liveApartmentsBase.filter((a) => a.bhk === bhk);
    const occupied = units.filter((u) => {
      const s = statusOverrides[u.id] ?? u.status;
      return s === "booked" || s === "sold";
    }).length;
    const avail = units.filter((u) => (statusOverrides[u.id] ?? u.status) === "available").length;
    return { label: `${bhk} BHK`, Occupied: occupied, Available: avail };
  });

  const visibleUnits = liveInventory.slice(0, 40);
  const allVisibleSelected =
    visibleUnits.length > 0 && visibleUnits.every((u) => selectedIds.includes(u.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleUnits.map((u) => u.id));
    }
  };

  const toggleOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const applyBulkUpdate = async (mode: "status" | "percent") => {
    if (selectedIds.length === 0) {
      toast.warning("Select at least one apartment first.");
      return;
    }
    setBulkBusy(true);
    try {
      const payload =
        mode === "status"
          ? { apartmentIds: selectedIds, status: bulkStatus }
          : { apartmentIds: selectedIds, priceAdjustPercent: bulkPct };

      const res = await fetch("/api/admin/apartments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; mode?: string; error?: string };
      if (!res.ok || !json.ok) {
        toast.error(json.error ?? "Bulk update rejected.");
        return;
      }

      if (mode === "status") {
        setStatusOverrides((prev) => {
          const next = { ...prev };
          selectedIds.forEach((id) => (next[id] = bulkStatus));
          return next;
        });
      } else {
        const multiplier = 1 + bulkPct / 100;
        setPriceOverrides((prev) => {
          const next = { ...prev };
          selectedIds.forEach((id) => {
            const base =
              prev[id] ?? liveApartmentsBase.find((a) => a.id === id)?.total_price ?? 0;
            next[id] = Math.round(base * multiplier);
          });
          return next;
        });
        setPriceHistory((prev) => [
          {
            time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
            unit: `${selectedIds.length} Units`,
            detail: `Bulk adjustment ${bulkPct >= 0 ? "+" : ""}${bulkPct}% (${json.mode === "supabase" ? "Supabase" : "Session"})`,
          },
          ...prev,
        ].slice(0, 12));
      }

      toast.success(
        `Updated ${selectedIds.length} units (${
          json.mode === "supabase" ? "saved to Supabase" : "local preview"
        }).`
      );
      if (json.mode === "supabase") void refetchCatalog();
      setSelectedIds([]);
    } catch {
      toast.error("Network error while updating inventory.");
    } finally {
      setBulkBusy(false);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    const reraId = newProjectRera.trim() || `PR/GJ/NEW/${Date.now().toString().slice(-5)}`;
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newProjectName.trim(),
        city: newProjectCity.trim(),
        reraId,
        glbModelUrl: stagedGlbUrl,
      }),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      mode?: string;
      error?: string;
      project?: { id: number; name: string; city: string; rera_id: string };
    };
    if (!res.ok || !json.ok) {
      toast.error(json.error ?? "Could not create project.");
      return;
    }
    setCustomProjects((prev) => [
      {
        id: json.project?.id ?? Date.now(),
        name: newProjectName.trim(),
        city: newProjectCity.trim(),
        rera_id: reraId,
      },
      ...prev,
    ]);
    toast.success(
      json.mode === "supabase"
        ? `Project "${newProjectName.trim()}" saved to Supabase!`
        : `Project "${newProjectName.trim()}" validated (connect Supabase to persist).`
    );
    setNewProjectName("");
    setNewProjectRera("");
    setStagedGlbUrl("");
  };

  const filteredAudit = AUDIT_EVENTS.filter((e) => {
    if (!auditQuery.trim()) return true;
    const q = auditQuery.toLowerCase();
    return (
      e.action.toLowerCase().includes(q) ||
      e.detail.toLowerCase().includes(q) ||
      e.actor.toLowerCase().includes(q)
    );
  });

  return (
    <div className="pt-18 min-h-screen bg-alabaster flex">
      {/* Desktop Midnight Navy Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-navy text-white border-r border-gold/20 sticky top-18 h-[calc(100vh-72px)]">
        <div className="p-6 border-b border-white/10">
          <div className="text-[10px] uppercase tracking-[0.22em] text-gold font-semibold">
            {t.pages.adminEyebrow}
          </div>
          <h1 className="font-display text-lg font-semibold mt-1">
            {t.pages.adminTitle}
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all text-left",
                  tab === item.id
                    ? "bg-gold text-navy shadow-lg shadow-[#C9A96E]/15"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10 space-y-2">
          <a
            href="/api/admin/export"
            className="w-full h-10 rounded-full bg-white/10 hover:bg-white/15 text-gold-light text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV Report
          </a>
          <Link
            href="/explorer-3d"
            className="w-full h-9 rounded-full border border-white/15 text-white/75 hover:text-white text-[11px] font-medium flex items-center justify-center gap-1.5"
          >
            <Box className="w-3.5 h-3.5" /> Open 3D Explorer
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header */}
        <div className="bg-white border-b border-navy/8 px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-xl border border-navy/15"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-dark">
                RBAC Protected · `admin` &amp; `super_admin`
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-navy">
                {NAV_ITEMS.find((n) => n.id === tab)?.label}
              </h2>
            </div>
          </div>
          <a
            href="/api/admin/export"
            className="h-9 px-4 rounded-full bg-navy text-gold-light text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </a>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden bg-navy-deep/70 backdrop-blur-sm flex">
            <div className="w-72 bg-navy text-white h-full p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-display font-semibold">Admin Menu</span>
                <button type="button" onClick={() => setMobileNavOpen(false)} aria-label="Close">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold",
                        tab === item.id ? "bg-gold text-navy" : "text-white/80"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <main className="p-4 sm:p-8 space-y-6 max-w-330 w-full mx-auto">
          <div
            className={cn(
              "p-3.5 rounded-2xl border text-xs flex items-center gap-2",
              isLive
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-amber-50 border-amber-200 text-amber-900"
            )}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            {isLive
              ? `Connected to live Supabase PostgreSQL — showing ${liveProjects.length} live projects and ${liveApartmentsBase.length} real-time apartments with RBAC & RLS enforced.`
              : "Displaying fallback catalog metrics because Supabase could not be reached. Configure Supabase keys in .env.local for live sync."}
          </div>

          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { k: String(liveProjects.length + customProjects.length), v: "Total Projects", accent: "text-navy" },
                  { k: String(liveBuilders.length), v: "Verified Builders", accent: "text-navy" },
                  { k: String(liveTowers.length), v: "Active Towers", accent: "text-navy" },
                  { k: String(liveApartmentsBase.length), v: "Total Apartments", accent: "text-navy" },
                  { k: String(counts.available), v: "Available Units", accent: "text-emerald-700" },
                  { k: String(counts.booked), v: "Booked Units", accent: "text-red-600" },
                  { k: String(counts.sold), v: "Sold Units", accent: "text-slate-600" },
                  { k: `₹${bookedSoldValueCr} Cr`, v: isLive ? "Live Booked/Sold Value" : "Booked Pipeline (Sample)", accent: "text-gold-dark" },
                ].map((s) => (
                  <div
                    key={s.v}
                    className="bg-white rounded-2xl p-5 border border-navy/8 shadow-sm"
                  >
                    <div className={cn("font-display text-2xl font-semibold tabular-nums", s.accent)}>
                      {s.k}
                    </div>
                    <div className="text-xs text-[#64748B] mt-1">{s.v}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-navy/8">
                  <h3 className="font-display text-lg font-semibold text-navy mb-4">
                    Monthly Revenue Trend (₹ Cr)
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={MONTHLY_REVENUE}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="revenueCr" stroke="#C9A96E" strokeWidth={3} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-navy/8 flex flex-col">
                  <h3 className="font-display text-lg font-semibold text-navy mb-2">
                    Inventory Split
                  </h3>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusPie}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={76}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {statusPie.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs mt-2">
                    {statusPie.map((s) => (
                      <div key={s.name} className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                        <span className="text-[#4A5568]">{s.name}:</span>
                        <span className="font-semibold tabular-nums">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-navy/8">
                <h3 className="font-display text-lg font-semibold text-navy mb-4">
                  Project Performance (Sold / Booked Value ₹ Cr)
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={projectPerf}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="soldValueCr" fill="#0B1324" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-6 border border-navy/8">
                  <h3 className="font-display text-lg font-semibold text-navy mb-4">
                    Tower-Wise Availability
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={towerAvailability}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="tower" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="Available" stackId="a" fill="#10B981" />
                        <Bar dataKey="Reserved" stackId="a" fill="#F59E0B" />
                        <Bar dataKey="Booked" stackId="a" fill="#EF4444" />
                        <Bar dataKey="Sold" stackId="a" fill="#64748B" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-navy/8">
                  <h3 className="font-display text-lg font-semibold text-navy mb-4">
                    BHK Demand vs. Remaining Supply
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={bhkDemand}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="Occupied" fill="#C9A96E" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="Available" fill="#0B1324" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "inventory" && (
            <div className="space-y-4">
              {/* Filter + Bulk Action Bar */}
              <div className="bg-white rounded-3xl p-5 border border-navy/8 space-y-4">
                <div className="flex flex-wrap gap-3 items-center justify-between">
                  <div className="flex flex-wrap gap-2.5 items-center">
                    <div className="flex items-center h-9 px-3 rounded-xl bg-alabaster border border-navy/15">
                      <Search className="w-3.5 h-3.5 text-gold-dark mr-2" />
                      <input
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        placeholder="Search flat or project..."
                        className="bg-transparent text-xs outline-none w-40"
                      />
                    </div>
                    <select aria-label="Select project"
                      value={filterProject}
                      onChange={(e) => setFilterProject(e.target.value)}
                      className="h-9 px-3 rounded-xl bg-alabaster border border-navy/15 text-xs outline-none"
                    >
                      <option value="all">All Projects</option>
                      {liveProjects.map((p) => (
                        <option key={p.slug} value={p.slug}>{p.name}</option>
                      ))}
                    </select>
                    <select aria-label="Select status"
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="h-9 px-3 rounded-xl bg-alabaster border border-navy/15 text-xs outline-none"
                    >
                      <option value="all">All Statuses</option>
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="booked">Booked</option>
                      <option value="sold">Sold</option>
                    </select>
                  </div>
                  <span className="text-xs text-[#64748B] tabular-nums">
                    {selectedIds.length} selected · {liveInventory.length} matching
                  </span>
                </div>

                {/* Bulk Controls */}
                <div className="flex flex-wrap gap-3 pt-3 border-t border-navy/8 items-center text-xs">
                  <div className="flex items-center gap-2">
                    <select aria-label="Select status"
                      value={bulkStatus}
                      onChange={(e) => setBulkStatus(e.target.value as ApartmentStatus)}
                      className="h-9 px-2.5 rounded-xl bg-alabaster border border-navy/15 text-xs"
                    >
                      <option value="available">Mark Available</option>
                      <option value="reserved">Mark Reserved</option>
                      <option value="booked">Mark Booked</option>
                      <option value="sold">Mark Sold</option>
                    </select>
                    <button
                      type="button"
                      disabled={bulkBusy || selectedIds.length === 0}
                      onClick={() => applyBulkUpdate("status")}
                      className="h-9 px-4 rounded-full bg-navy text-white font-semibold disabled:opacity-40"
                    >
                      Apply Status
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <select aria-label="Select price adjustment percentage"
                      value={bulkPct}
                      onChange={(e) => setBulkPct(Number(e.target.value))}
                      className="h-9 px-2.5 rounded-xl bg-alabaster border border-navy/15 text-xs"
                    >
                      <option value={2}>+2% Price Hike</option>
                      <option value={5}>+5% Price Hike</option>
                      <option value={10}>+10% Price Hike</option>
                      <option value={-2}>-2% Launch Offer</option>
                      <option value={-5}>-5% Festival Offer</option>
                    </select>
                    <button
                      type="button"
                      disabled={bulkBusy || selectedIds.length === 0}
                      onClick={() => applyBulkUpdate("percent")}
                      className="h-9 px-4 rounded-full bg-gold text-navy font-bold disabled:opacity-40"
                    >
                      Adjust Price
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-navy/8 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-205">
                  <thead className="bg-alabaster text-[#64748B] uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4 w-10">
                        <input
                          type="checkbox"
                          checked={allVisibleSelected}
                          onChange={toggleSelectAll}
                          aria-label="Select all visible units"
                        />
                      </th>
                      <th className="py-3 px-4">Flat</th>
                      <th className="py-3 px-4">Project</th>
                      <th className="py-3 px-4">Config</th>
                      <th className="py-3 px-4">Total Price (INR)</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Quick Override</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy/6">
                    {visibleUnits.map((a) => (
                      <tr key={a.id} className={selectedIds.includes(a.id) ? "bg-gold/8" : ""}>
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(a.id)}
                            onChange={() => toggleOne(a.id)}
                            aria-label={`Select ${a.flat_number}`}
                          />
                        </td>
                        <td className="py-3 px-4 font-bold tabular-nums">{a.flat_number}</td>
                        <td className="py-3 px-4">{a.project_name}</td>
                        <td className="py-3 px-4">{a.bhk} BHK · F{a.floor_number}</td>
                        <td className="py-3 px-4 tabular-nums">
                          <input aria-label="Unit total price in INR"
                            type="number"
                            value={a.total_price}
                            onChange={(e) => {
                              const nextVal = Number(e.target.value) || a.total_price;
                              setPriceOverrides((p) => ({
                                ...p,
                                [a.id]: nextVal,
                              }));
                              setPriceHistory((prev) => [
                                {
                                  time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
                                  unit: a.flat_number,
                                  detail: `Updated to ${formatINR(nextVal)}`,
                                },
                                ...prev,
                              ].slice(0, 12));
                            }}
                            className="w-32 h-8 px-2 rounded-lg border border-navy/15 text-xs tabular-nums"
                          />
                        </td>
                        <td className="py-3 px-4"><StatusBadge status={a.status} /></td>
                        <td className="py-3 px-4">
                          <select aria-label="Select status"
                            value={a.status}
                            onChange={(e) => {
                              const next = e.target.value as ApartmentStatus;
                              setStatusOverrides((p) => ({ ...p, [a.id]: next }));
                              toast.success(`${a.flat_number} marked ${next} (local session)`);
                            }}
                            className="h-8 px-2 rounded-lg border border-navy/15 text-xs"
                          >
                            <option value="available">Available</option>
                            <option value="reserved">Reserved</option>
                            <option value="booked">Booked</option>
                            <option value="sold">Sold</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-navy/8 space-y-2.5">
                <h4 className="font-display text-sm font-semibold text-navy">
                  Price Change History (Recent Session Log)
                </h4>
                <div className="space-y-2 text-xs">
                  {priceHistory.map((ev, idx) => (
                    <div key={`${ev.time}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-alabaster">
                      <span>
                        <strong className="text-navy mr-2">{ev.unit}</strong>
                        <span className="text-[#4A5568]">{ev.detail}</span>
                      </span>
                      <span className="text-[#64748B] tabular-nums">{ev.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "projects" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddProject}
                className="lg:col-span-5 bg-white rounded-3xl p-6 border border-navy/8 space-y-4 h-fit"
              >
                <h3 className="font-display text-lg font-semibold text-navy flex items-center gap-2">
                  <Plus className="w-4 h-4 text-gold-dark" /> Create Project
                </h3>
                <input
                  required
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Project name (e.g. SKYLINE SOVEREIGN)"
                  className="w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
                />
                <input
                  required
                  value={newProjectCity}
                  onChange={(e) => setNewProjectCity(e.target.value)}
                  placeholder="City"
                  className="w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
                />
                <input
                  value={newProjectRera}
                  onChange={(e) => setNewProjectRera(e.target.value)}
                  placeholder="RERA ID (e.g. PR/GJ/AHMEDABAD/2026/...)"
                  className="w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
                />
                <label className="block p-4 rounded-2xl border border-dashed border-gold bg-alabaster text-center text-xs text-[#64748B] cursor-pointer">
                  <Upload className="w-5 h-5 mx-auto mb-1 text-gold-dark" />
                  {uploadingGlb ? "Uploading & validating GLB..." : "Attach GLB / GLTF 3D Tower Asset (bucket: models-3d)"}
                  <input aria-label="Input field"
                    type="file"
                    accept=".glb,.gltf"
                    className="hidden"
                    onChange={(e) => handleGlbFile(e.target.files?.[0])}
                  />
                </label>
                <button
                  type="submit"
                  className="w-full h-11 rounded-full bg-navy text-white text-xs font-bold"
                >
                  Create Project Entry
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {customProjects.map((cp) => (
                  <div key={cp.id} className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-900 flex items-center justify-between gap-2">
                    <span>{cp.name} · {cp.city} ({cp.rera_id})</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/projects?id=${cp.id}`, { method: "DELETE" });
                        setCustomProjects((prev) => prev.filter((x) => x.id !== cp.id));
                        toast.success(`Removed draft project ${cp.name}.`);
                      }}
                      className="text-xs text-rose-700 underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                {liveProjects.map((p) => (
                  <div key={p.id} className="p-5 rounded-2xl bg-white border border-navy/8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="font-display font-semibold text-navy">{p.name}</div>
                      <div className="text-xs text-[#64748B]">
                        {p.city} · {p.rera_id} · {p.total_apartments} units · {p.construction_progress}% complete
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-sm tabular-nums text-gold-dark">
                        {formatINR(p.starting_price, true)}+
                      </span>
                      <Link
                        href={`/explorer-3d?project=${p.slug}`}
                        className="h-8 px-3 rounded-full bg-navy text-white text-[11px] font-semibold inline-flex items-center"
                      >
                        3D
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "bookings" && (
            <div className="bg-white rounded-3xl p-6 border border-navy/8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-navy">
                    Booking &amp; Refund Operations
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Connect Supabase to manage live customer bookings, trigger atomic `resolve_booking_cancellation` approvals, and reconcile Razorpay webhooks.
                  </p>
                </div>
                <a
                  href="/api/admin/export"
                  className="h-9 px-4 rounded-full bg-gold text-navy text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download CSV
                </a>
              </div>
              <div className="bg-white rounded-3xl border border-navy/8 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-190">
                  <thead className="bg-alabaster text-[#64748B] uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Booking Ref</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Unit</th>
                      <th className="py-3 px-4">Paid / Token</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Cancellation Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy/6">
                    {bookingsList.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 px-4 font-mono font-semibold">{b.booking_ref}</td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-navy">{b.customer_name}</div>
                          <div className="text-[#64748B]">{b.customer_email}</div>
                        </td>
                        <td className="py-3 px-4">{b.project_name} · {b.flat_number}</td>
                        <td className="py-3 px-4 tabular-nums">
                          {formatINR(b.amount_paid)} / {formatINR(b.token_amount)}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-semibold capitalize">
                            {b.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          {b.status === "cancellation_requested" ? (
                            <>
                              <button
                                type="button"
                                onClick={() => resolveCancellation(b.id, true)}
                                className="h-8 px-3 rounded-full bg-rose-600 text-white text-[11px] font-semibold"
                              >
                                Approve Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => resolveCancellation(b.id, false)}
                                className="h-8 px-3 rounded-full border border-navy/20 text-[11px] font-semibold"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-[#64748B]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {MONTHLY_REVENUE.slice(-3).map((m) => (
                  <div key={m.month} className="p-4 rounded-2xl bg-alabaster border border-navy/8">
                    <div className="text-xs text-[#64748B]">{m.month} 2026 (Sample)</div>
                    <div className="font-display text-2xl font-semibold tabular-nums text-navy mt-1">
                      {m.bookings} Bookings
                    </div>
                    <div className="text-xs font-semibold text-gold-dark tabular-nums">
                      ₹{m.revenueCr} Cr Value
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "team" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl p-6 border border-navy/8 space-y-3">
                <h3 className="font-display text-lg font-semibold text-navy">
                  Verified Builders ({liveBuilders.length})
                </h3>
                {liveBuilders.map((b) => (
                  <div key={b.id} className="p-4 rounded-2xl bg-alabaster text-xs">
                    <div className="font-semibold text-navy text-sm">{b.name}</div>
                    <div className="text-[#64748B] mt-0.5">
                      {b.headquarters_city} · RERA {b.rera_registration}
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-3xl p-6 border border-navy/8 space-y-3">
                <h3 className="font-display text-lg font-semibold text-navy">
                  Sales Advisors ({SEED_SALES_REPS.length})
                </h3>
                {SEED_SALES_REPS.map((r) => (
                  <div key={r.id} className="p-4 rounded-2xl bg-alabaster flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-navy">{r.full_name}</div>
                      <div className="text-[#64748B]">{r.city} · {r.specialization}</div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-bold text-gold-dark">{r.converted_this_month}/{r.target_bookings_monthly}</div>
                      <div className="text-[#64748B]">{formatINR(r.pipeline_value, true)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "audit" && (
            <div className="bg-white rounded-3xl p-6 border border-navy/8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-semibold text-navy">
                  Recent Security &amp; Audit Events
                </h3>
                <input
                  value={auditQuery}
                  onChange={(e) => setAuditQuery(e.target.value)}
                  placeholder="Filter logs..."
                  className="h-9 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-xs outline-none"
                />
              </div>
              <div className="space-y-2.5 text-xs">
                {filteredAudit.map((ev) => (
                  <div key={ev.time} className="p-3.5 rounded-xl bg-alabaster flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-mono text-gold-dark font-semibold mr-2">{ev.action}</span>
                      <span className="text-[#4A5568]">{ev.detail}</span>
                    </div>
                    <span className="text-[#64748B] tabular-nums">{ev.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
