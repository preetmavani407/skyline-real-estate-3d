"use client";

import React, { useState } from "react";
import { Calendar, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/shared/status-badge";
import { useApp } from "@/components/providers/app-providers";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";

const SLOTS = [
  "10:00 AM",
  "11:30 AM",
  "01:00 PM",
  "03:00 PM",
  "04:30 PM",
  "06:00 PM",
] as const;

export default function SiteVisitPage() {
  const { projects } = useLiveCatalog();
  const { t } = useApp();
  const [form, setForm] = useState({
    projectId: 0,
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    visitDate: "2027-01-05",
    visitSlot: "11:30 AM" as (typeof SLOTS)[number],
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    id: string;
    visit_date: string;
    visit_slot: string;
  } | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/site-visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          projectId: form.projectId || projects[0]?.id || 4,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        visit?: { id: string; visit_date: string; visit_slot: string };
      };
      if (!res.ok) {
        toast.error(json.error ?? "Unable to schedule site visit.");
        return;
      }
      setConfirmed(json.visit ?? null);
      toast.success("Site visit scheduled successfully!");
    } catch {
      toast.error("Network error while scheduling visit.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow={t.pages.siteVisitEyebrow}
        title={t.pages.siteVisitTitle}
        subtitle={t.pages.siteVisitSubtitle}
      />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {confirmed ? (
          <div className="bg-white rounded-3xl p-10 border border-emerald-200 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h2 className="font-display text-2xl font-semibold text-navy">
              Appointment Confirmed — {confirmed.id}
            </h2>
            <p className="text-sm text-[#4A5568]">
              Scheduled for <strong>{confirmed.visit_date}</strong> at <strong>{confirmed.visit_slot}</strong>.
            </p>
            <button
              type="button"
              onClick={() => setConfirmed(null)}
              className="h-10 px-6 rounded-full bg-navy text-white text-xs font-semibold"
            >
              Schedule / Reschedule Another
            </button>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="bg-white rounded-3xl p-8 border border-navy/8 shadow-sm space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">Full Name *</label>
                <input aria-label="Full name"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">Mobile (+91) *</label>
                <input
                  required
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  placeholder="9825012345"
                  className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">Email *</label>
                <input aria-label="Email address"
                  type="email"
                  required
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">Project *</label>
                <select aria-label="Select project"
                  value={form.projectId || projects[0]?.id || ""}
                  onChange={(e) => setForm({ ...form, projectId: Number(e.target.value) })}
                  className="mt-1.5 w-full h-11 px-3 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.city})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A5568] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-gold-dark" /> Preferred Date *
                </label>
                <input aria-label="Preferred visit date"
                  type="date"
                  required
                  value={form.visitDate}
                  onChange={(e) => setForm({ ...form, visitDate: e.target.value })}
                  className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A5568] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-gold-dark" /> Time Slot *
                </label>
                <select aria-label="Select time slot"
                  value={form.visitSlot}
                  onChange={(e) =>
                    setForm({ ...form, visitSlot: e.target.value as (typeof SLOTS)[number] })
                  }
                  className="mt-1.5 w-full h-11 px-3 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
                >
                  {SLOTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A5568]">Preferences / Message</label>
              <textarea
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Preferred BHK, chauffeur pickup request, or questions..."
                className="mt-1.5 w-full p-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-full bg-gold hover:bg-gold-light text-navy text-sm font-bold transition-colors disabled:opacity-60"
            >
              {loading ? "Checking Slot Availability..." : "Confirm Private Site Visit"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
