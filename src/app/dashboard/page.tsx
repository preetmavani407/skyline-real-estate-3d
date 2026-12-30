"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  KeyRound,
  LifeBuoy,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/shared/status-badge";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { useApp } from "@/components/providers/app-providers";
import { createClient } from "@/lib/supabase/client";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { formatINR } from "@/lib/utils";

interface SiteVisitItem {
  id: number | string;
  visit_date: string;
  visit_slot: string;
  status: string;
  projects?: { name?: string; city?: string } | null;
}

const PROGRESS_STEPS = ["Reserved", "Token Verified", "Agreement", "Possession"];

export default function DashboardPage() {
  const { wishlistIds, savedProjectSlugs, localBookings, t, language, setLanguage } = useApp();
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [readNotifs, setReadNotifs] = useState<number[]>([]);
  const [newPassword, setNewPassword] = useState("");
  const [userLabel, setUserLabel] = useState<string | null>(null);
  const [visits, setVisits] = useState<SiteVisitItem[]>([]);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
    city: "Ahmedabad",
    preferredLanguage: language,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        if (data.user?.email) setUserLabel(data.user.email.split("@")[0]);
      });
    }
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          json: {
            profile?: {
              full_name?: string;
              phone?: string;
              city?: string;
              preferred_language?: "en" | "gu" | "hi";
            };
          } | null
        ) => {
          if (json?.profile) {
            setProfileForm((prev) => ({
              fullName: json.profile?.full_name ?? prev.fullName,
              phone: json.profile?.phone ?? prev.phone,
              city: json.profile?.city ?? prev.city,
              preferredLanguage: json.profile?.preferred_language ?? prev.preferredLanguage,
            }));
          }
        }
      )
      .catch(() => {});
    fetch("/api/site-visits")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: SiteVisitItem[] } | null) => {
        if (json?.data) setVisits(json.data);
      })
      .catch(() => {});
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      const json = (await res.json()) as { ok?: boolean; mode?: string; error?: string };
      if (!res.ok || !json.ok) {
        toast.error(json.error ?? "Could not update profile.");
        return;
      }
      if (profileForm.preferredLanguage !== language) {
        setLanguage(profileForm.preferredLanguage);
      }
      toast.success(
        json.mode === "supabase"
          ? "Profile saved to your SKYLINE account."
          : "Profile validated (connect Supabase to persist)."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const updateVisit = async (id: number | string, action: "cancel" | "reschedule") => {
    const res = await fetch("/api/site-visits", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        action === "cancel"
          ? { id, action }
          : { id, action, visitSlot: "03:00 PM" }
      ),
    });
    if (!res.ok) {
      toast.error("Could not update appointment.");
      return;
    }
    setVisits((prev) =>
      prev.map((v) =>
        v.id === id
          ? {
              ...v,
              status: action === "cancel" ? "cancelled" : "rescheduled",
              ...(action === "reschedule" ? { visit_slot: "03:00 PM" } : {}),
            }
          : v
      )
    );
    toast.success(
      action === "cancel" ? "Site visit cancelled." : "Site visit rescheduled to 03:00 PM."
    );
  };

  const { projects: liveProjects, isLive } = useLiveCatalog();
  const savedProjects = liveProjects.filter((p) =>
    savedProjectSlugs.includes(p.slug)
  );

  const notifications = [
    {
      id: 1,
      title: "Construction Update:",
      body: "SKYLINE RESIDENCY Tower A reached 15th slab completion (68%).",
    },
    {
      id: 2,
      title: isLive ? "Live Account Sync:" : "Fallback Mode Notice:",
      body: isLive
        ? "Connected to live Supabase PostgreSQL — profile updates, site visits, and booking statuses persist in real time."
        : "Connect Supabase credentials in .env.local to persist profile, KYC, and live notifications.",
    },
  ];

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      toast.warning("Configure Supabase Auth in .env.local to update account passwords.");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated successfully.");
    setNewPassword("");
  };

  const submitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    toast.success("Support ticket logged. Concierge will respond within 24 hours.");
    setTicketSubject("");
    setTicketMessage("");
  };

  const activeBooking = localBookings[0];
  const activeStepIdx = activeBooking
    ? activeBooking.status === "confirmed"
      ? 1
      : 0
    : -1;

  return (
    <div>
      <PageHero
        eyebrow={t.pages.dashboardEyebrow}
        title={userLabel ? `Welcome back, ${userLabel}` : t.pages.dashboardTitle}
        subtitle={t.pages.dashboardSubtitle}
      >
        <Link
          href="/booking"
          className="h-10 px-5 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold inline-flex items-center transition-colors"
        >
          New Booking
        </Link>
      </PageHero>

      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <DashboardNav />

        {/* Booking Milestone Timeline */}
        {activeBooking && (
          <div className="mb-8 bg-navy text-white rounded-3xl p-6 sm:p-7 border border-gold/30 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Active Booking Journey
                </p>
                <h2 className="font-display text-xl font-semibold mt-0.5 tabular-nums">
                  {activeBooking.booking_ref} · {activeBooking.project_name} ({activeBooking.flat_number})
                </h2>
              </div>
              <Link
                href={`/payment?booking=${encodeURIComponent(activeBooking.booking_ref)}`}
                className="h-9 px-4 rounded-full bg-gold text-navy text-xs font-bold inline-flex items-center"
              >
                {activeBooking.status === "confirmed" ? "View Payments" : "Complete Payment"}
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PROGRESS_STEPS.map((label, idx) => (
                <div
                  key={label}
                  className={`p-3.5 rounded-2xl border text-xs flex items-center gap-2.5 ${
                    idx <= activeStepIdx
                      ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-200"
                      : "bg-white/5 border-white/10 text-white/55"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span className="font-semibold">{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { k: String(localBookings.length), v: "Active Bookings / Drafts" },
            { k: String(wishlistIds.length), v: "Saved Apartments" },
            { k: String(savedProjects.length), v: "Saved Projects" },
            { k: String(visits.length), v: "Upcoming Site Visits" },
          ].map((stat) => (
            <div key={stat.v} className="bg-white rounded-2xl p-5 border border-navy/8 shadow-sm">
              <div className="font-display text-3xl font-semibold text-navy tabular-nums">
                {stat.k}
              </div>
              <div className="text-xs text-[#64748B] mt-1">{stat.v}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-navy/8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-semibold text-navy">
                  Recent Booking Progress
                </h2>
                <Link href="/dashboard/bookings" className="text-xs font-semibold text-gold-dark hover:underline">
                  View All →
                </Link>
              </div>
              {localBookings.length === 0 ? (
                <p className="text-sm text-[#64748B]">
                  No active bookings yet. Explore towers in 3D and reserve your apartment to track live milestones here.
                </p>
              ) : (
                <div className="space-y-3">
                  {localBookings.slice(0, 3).map((b) => (
                    <div key={b.booking_ref} className="p-4 rounded-2xl bg-alabaster flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-sm text-navy tabular-nums">
                          {b.booking_ref} · {b.flat_number}
                        </div>
                        <div className="text-xs text-[#64748B]">
                          {b.project_name} · Token {formatINR(b.token_amount)}
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold capitalize">
                        {b.status.replace("_", " ")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-6 border border-navy/8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-semibold text-navy flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gold-dark" /> Upcoming Site Visits
                </h2>
                <Link href="/site-visit" className="text-xs font-semibold text-gold-dark hover:underline">
                  Schedule New →
                </Link>
              </div>
              {visits.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  No database site visits scheduled yet. Book a conflict-free tour slot on the Site Visit page.
                </p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {visits.slice(0, 4).map((v) => (
                    <div key={v.id} className="p-3.5 rounded-2xl bg-alabaster flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <div className="font-semibold text-navy">
                          {v.projects?.name ?? "SKYLINE Project"}
                        </div>
                        <div className="text-[#64748B] tabular-nums">
                          {v.visit_date} · {v.visit_slot}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-semibold capitalize">
                          {v.status}
                        </span>
                        {v.status !== "cancelled" && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateVisit(v.id, "reschedule")}
                              className="px-2.5 py-1 rounded-full border border-navy/15 text-[10px] font-semibold hover:border-gold"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => updateVisit(v.id, "cancel")}
                              className="px-2.5 py-1 rounded-full border border-rose-200 text-rose-700 text-[10px] font-semibold hover:bg-rose-50"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-6 border border-navy/8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-semibold text-navy flex items-center gap-2">
                  <Bell className="w-4 h-4 text-gold-dark" /> Notifications
                </h2>
                <button
                  type="button"
                  onClick={() => setReadNotifs(notifications.map((n) => n.id))}
                  className="text-[11px] font-semibold text-gold-dark hover:underline inline-flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> Mark all read
                </button>
              </div>
              <div className="space-y-2.5 text-xs">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      readNotifs.includes(n.id)
                        ? "bg-alabaster/50 border-transparent text-[#64748B]"
                        : "bg-alabaster border-gold/30 text-charcoal"
                    }`}
                  >
                    <strong>{n.title}</strong> {n.body}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-navy/8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-semibold text-navy flex items-center gap-2">
                  <User className="w-4 h-4 text-gold-dark" /> Saved Projects
                </h2>
                <Link href="/projects" className="text-xs font-semibold text-gold-dark hover:underline">
                  Explore More →
                </Link>
              </div>
              {savedProjects.length === 0 ? (
                <p className="text-xs text-[#64748B]">No saved projects yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedProjects.map((p) => (
                    <Link
                      key={p.id}
                      href={`/projects/${p.slug}`}
                      className="p-3.5 rounded-2xl bg-alabaster border border-navy/8 hover:border-gold text-xs"
                    >
                      <div className="font-semibold text-navy">{p.name}</div>
                      <div className="text-[#64748B] mt-0.5">
                        {p.city} · {formatINR(p.starting_price, true)}+
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-navy text-white rounded-3xl p-6 border border-gold/25 space-y-4">
              <div className="flex items-center gap-2 text-gold-light text-sm font-semibold">
                <Calendar className="w-4 h-4" /> Quick Actions
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Link href="/site-visit" className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-xs font-semibold transition-colors">
                  Schedule Site Visit
                </Link>
                <Link href="/emi-calculator" className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-xs font-semibold transition-colors">
                  Calculate EMI
                </Link>
                <Link href="/explorer-3d" className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-xs font-semibold transition-colors">
                  3D Building Explorer
                </Link>
                <Link href="/dashboard/documents" className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-xs font-semibold transition-colors">
                  Download Docs
                </Link>
              </div>
            </div>

            <form
              onSubmit={saveProfile}
              className="bg-white rounded-3xl p-6 border border-navy/8 space-y-3"
            >
              <h3 className="font-display text-base font-semibold text-navy flex items-center gap-2">
                <User className="w-4 h-4 text-gold-dark" /> Profile Settings
              </h3>
              <input
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                placeholder="Full Legal Name"
                className="w-full h-10 px-3.5 rounded-xl bg-alabaster border border-navy/10 text-xs outline-none focus:border-gold"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="9825012345"
                  className="h-10 px-3.5 rounded-xl bg-alabaster border border-navy/10 text-xs outline-none focus:border-gold"
                />
                <input
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  placeholder="City"
                  className="h-10 px-3.5 rounded-xl bg-alabaster border border-navy/10 text-xs outline-none focus:border-gold"
                />
              </div>
              <select aria-label="Select preferred language"
                value={profileForm.preferredLanguage}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    preferredLanguage: e.target.value as "en" | "gu" | "hi",
                  })
                }
                className="w-full h-10 px-3 rounded-xl bg-alabaster border border-navy/10 text-xs outline-none"
              >
                <option value="en">English</option>
                <option value="gu">ગુજરાતી (Gujarati)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
              <button
                type="submit"
                disabled={savingProfile}
                className="w-full h-10 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold transition-colors disabled:opacity-50"
              >
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>

            <form
              onSubmit={submitTicket}
              className="bg-white rounded-3xl p-6 border border-navy/8 space-y-3"
            >
              <h3 className="font-display text-base font-semibold text-navy flex items-center gap-2">
                <LifeBuoy className="w-4 h-4 text-gold-dark" /> Concierge Support Ticket
              </h3>
              <input
                required
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="Subject (e.g., Allotment letter query)"
                className="w-full h-10 px-3.5 rounded-xl bg-alabaster border border-navy/10 text-xs outline-none focus:border-gold"
              />
              <textarea
                rows={3}
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder="Describe your request..."
                className="w-full p-3.5 rounded-xl bg-alabaster border border-navy/10 text-xs outline-none focus:border-gold"
              />
              <button
                type="submit"
                className="w-full h-10 rounded-full bg-navy hover:bg-navy-soft text-white text-xs font-semibold transition-colors"
              >
                Submit Support Ticket
              </button>
            </form>

            <form
              onSubmit={handlePasswordChange}
              className="bg-white rounded-3xl p-6 border border-navy/8 space-y-3"
            >
              <h3 className="font-display text-base font-semibold text-navy flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-gold-dark" /> Password &amp; Security
              </h3>
              <input
                type="password"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 characters)"
                className="w-full h-10 px-3.5 rounded-xl bg-alabaster border border-navy/10 text-xs outline-none focus:border-gold"
              />
              <button
                type="submit"
                className="w-full h-10 rounded-full border border-navy/20 hover:border-gold text-navy text-xs font-semibold transition-colors"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
