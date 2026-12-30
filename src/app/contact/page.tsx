"use client";

import React, { useState } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/shared/status-badge";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";
import { useApp } from "@/components/providers/app-providers";
import { buildWhatsAppUrl } from "@/lib/utils";

export default function ContactPage() {
  const { projects } = useLiveCatalog();
  const { language } = useApp();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    projectId: 0,
    message: "",
  });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          projectId: form.projectId || projects[0]?.id || 4,
          source: "website",
          preferredLanguage: language,
        }),
      });
      const json = (await res.json()) as { error?: string; reference?: string };
      if (!res.ok) {
        toast.error(json.error ?? "Please verify your details.");
        return;
      }
      toast.success(`Enquiry received (${json.reference}). Our advisor will call shortly.`);
      setForm({ ...form, fullName: "", email: "", phone: "", message: "" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Private Advisory"
        title="Contact SKYLINE Concierge"
        subtitle="Connect with our regional sales galleries in Ahmedabad, Mumbai, Gandhinagar (GIFT City), and Bengaluru."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          {[
            { city: "Ahmedabad (HQ)", addr: "Plot 14, Bodakdev Extension, SG Highway, Ahmedabad 380054", phone: "+91 98250 12345" },
            { city: "Mumbai Gallery", addr: "Annie Besant Road, Worli Sea Face, Mumbai 400018", phone: "+91 22 4011 8900" },
            { city: "GIFT City Desk", addr: "Zone 3, Smart Financial Corridor, Gandhinagar 382355", phone: "+91 99099 44404" },
            { city: "Bengaluru Lounge", addr: "100 Feet Road, Indiranagar, Bengaluru 560038", phone: "+91 80 4556 2200" },
          ].map((o) => (
            <div key={o.city} className="bg-white rounded-2xl p-5 border border-navy/8 space-y-1.5">
              <div className="font-display font-semibold text-navy">{o.city}</div>
              <div className="text-xs text-[#64748B] flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-gold-dark shrink-0 mt-0.5" /> {o.addr}
              </div>
              <div className="text-xs text-navy flex items-center gap-2 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-gold-dark" /> {o.phone}
              </div>
            </div>
          ))}
          <a
            href={buildWhatsAppUrl("Hello SKYLINE Concierge, I have a sales enquiry.")}
            target="_blank"
            rel="noreferrer"
            className="w-full h-12 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" /> Chat Directly on WhatsApp
          </a>
        </div>

        <form
          onSubmit={onSubmit}
          className="lg:col-span-7 bg-white rounded-3xl p-8 border border-navy/8 shadow-sm space-y-5 h-fit"
        >
          <div className="flex items-center gap-2 text-gold-dark text-xs font-semibold uppercase tracking-[0.18em]">
            <Mail className="w-4 h-4" /> Direct Enquiry Form
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Full Name *"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="h-11 px-4 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
            />
            <input
              required
              placeholder="Indian Mobile (+91) *"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="h-11 px-4 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-11 px-4 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
            />
            <select aria-label="Select project"
              value={form.projectId || projects[0]?.id || ""}
              onChange={(e) => setForm({ ...form, projectId: Number(e.target.value) })}
              className="h-11 px-3 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.city})</option>
              ))}
            </select>
          </div>
          <textarea
            rows={4}
            placeholder="Tell us about your preferred BHK, floor, or timeline..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full p-4 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-12 px-8 rounded-full bg-gold hover:bg-gold-light text-navy text-sm font-bold transition-colors disabled:opacity-60"
          >
            {loading ? "Sending..." : "Submit Enquiry"}
          </button>
        </form>
      </section>
    </div>
  );
}
