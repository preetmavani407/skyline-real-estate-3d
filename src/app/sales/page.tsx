"use client";

import React, { useEffect, useState } from "react";
import { MessageCircle, Plus } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { PageHero } from "@/components/shared/status-badge";
import { useApp } from "@/components/providers/app-providers";
import { SEED_SALES_REPS } from "@/lib/data/seed";
import { buildLeadWhatsAppUrl, formatINR } from "@/lib/utils";

interface LeadRow {
  id: number;
  name: string;
  phone: string;
  city: string;
  interest: string;
  stage: string;
  rep: string;
  value: number;
}

const INITIAL_LEADS: LeadRow[] = [
  { id: 1, name: "Harshvardhan Desai", phone: "9825041122", city: "Ahmedabad", interest: "3 BHK Residency", stage: "site_visit_done", rep: "Aarav Mehta", value: 16500000 },
  { id: 2, name: "Neha & Kabir Singhania", phone: "9820054321", city: "Mumbai", interest: "4 BHK Celestia", stage: "negotiation", rep: "Kavya Nair", value: 98000000 },
  { id: 3, name: "Siddharth Rao", phone: "9845098765", city: "Bengaluru", interest: "3 BHK Verde", stage: "contacted", rep: "Rohan Kulkarni", value: 38200000 },
  { id: 4, name: "Devangi Shah", phone: "9909033445", city: "Gandhinagar", interest: "2 BHK Aurelia", stage: "booked", rep: "Priya Patel", value: 13200000 },
  { id: 5, name: "Manan Thakkar", phone: "9898011223", city: "Ahmedabad", interest: "4 BHK Residency", stage: "new", rep: "Aarav Mehta", value: 26800000 },
];

export default function SalesDashboardPage() {
  const { t, language } = useApp();
  const [waLang, setWaLang] = useState<"en" | "gu" | "hi">(language);
  const [leads, setLeads] = useState<LeadRow[]>(INITIAL_LEADS);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "Ahmedabad",
    interest: "3 BHK Residency",
    budgetMax: 18000000,
  });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetch("/api/sales/leads")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          json: {
            mode?: string;
            data?: Array<{
              id: number;
              full_name: string;
              phone?: string;
              budget_max?: number;
              stage: string;
              notes?: string;
              projects?: { name?: string; city?: string } | null;
              sales_representatives?: { full_name?: string } | null;
            }>;
          } | null
        ) => {
          if (json?.mode === "supabase" && json.data && json.data.length > 0) {
            setLeads(
              json.data.map((r) => ({
                id: r.id,
                name: r.full_name,
                phone: r.phone ?? "",
                city: r.projects?.city ?? "India",
                interest: r.notes ?? r.projects?.name ?? "Luxury Residence",
                stage: r.stage,
                rep: r.sales_representatives?.full_name ?? "Aarav Mehta",
                value: Number(r.budget_max ?? 15000000),
              }))
            );
          }
        }
      )
      .catch(() => {});
  }, []);

  const addLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    try {
      const res = await fetch("/api/sales/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; lead?: LeadRow; mode?: string };
      if (!res.ok || !json.ok) {
        toast.error(json.error ?? "Please enter valid lead details & 10-digit mobile.");
        return;
      }
      setLeads((prev) => [
        {
          id: json.lead?.id ?? Date.now(),
          name: form.fullName,
          phone: form.phone,
          city: form.city,
          interest: form.interest,
          stage: "new",
          rep: "Aarav Mehta",
          value: form.budgetMax,
        },
        ...prev,
      ]);
      toast.success(
        json.mode === "supabase" ? "Lead saved to Supabase CRM." : "Lead added (local preview)."
      );
      setForm({ ...form, fullName: "", email: "", phone: "" });
    } finally {
      setAdding(false);
    }
  };

  const patchLead = async (leadId: number, patch: { stage?: string; assignedRepId?: number | null }) => {
    const res = await fetch("/api/sales/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: leadId, ...patch }),
    });
    if (!res.ok) {
      toast.error("Failed to persist lead update.");
    }
  };

  const funnelData = [
    { stage: "New", count: leads.filter((l) => l.stage === "new").length + 40 },
    { stage: "Contacted", count: leads.filter((l) => l.stage === "contacted").length + 30 },
    { stage: "Site Visit", count: leads.filter((l) => l.stage === "site_visit_done").length + 19 },
    { stage: "Negotiation", count: leads.filter((l) => l.stage === "negotiation").length + 11 },
    { stage: "Booked", count: leads.filter((l) => l.stage === "booked").length + 6 },
  ];

  return (
    <div>
      <PageHero
        eyebrow={t.pages.salesEyebrow}
        title={t.pages.salesTitle}
        subtitle={t.pages.salesSubtitle}
      />

      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-navy/8">
            <h3 className="font-display text-lg font-semibold text-navy mb-4">
              Sales Conversion Funnel
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#C9A96E" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-navy/8 space-y-3">
            <h3 className="font-display text-lg font-semibold text-navy">
              Advisor Performance
            </h3>
            {SEED_SALES_REPS.map((r) => (
              <div key={r.id} className="p-3.5 rounded-2xl bg-alabaster flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-navy">{r.full_name}</div>
                  <div className="text-[#64748B]">{r.city} · {r.specialization}</div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="font-bold text-gold-dark">
                    {r.converted_this_month}/{r.target_bookings_monthly} bookings
                  </div>
                  <div className="text-[#64748B]">{formatINR(r.pipeline_value, true)} pipeline</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Lead Form */}
        <form
          onSubmit={addLead}
          className="bg-white rounded-3xl p-6 border border-navy/8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div className="lg:col-span-1">
            <label className="text-[11px] font-semibold text-[#4A5568]">Lead Name *</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Buyer name"
              className="mt-1 w-full h-10 px-3 rounded-xl bg-alabaster border border-navy/15 text-xs outline-none"
            />
          </div>
          <div className="lg:col-span-1">
            <label className="text-[11px] font-semibold text-[#4A5568]">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="buyer@domain.com"
              className="mt-1 w-full h-10 px-3 rounded-xl bg-alabaster border border-navy/15 text-xs outline-none"
            />
          </div>
          <div className="lg:col-span-1">
            <label className="text-[11px] font-semibold text-[#4A5568]">Mobile (+91) *</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="9825012345"
              className="mt-1 w-full h-10 px-3 rounded-xl bg-alabaster border border-navy/15 text-xs outline-none"
            />
          </div>
          <div className="lg:col-span-1">
            <label className="text-[11px] font-semibold text-[#4A5568]">Interest</label>
            <input aria-label="Property interest"
              value={form.interest}
              onChange={(e) => setForm({ ...form, interest: e.target.value })}
              className="mt-1 w-full h-10 px-3 rounded-xl bg-alabaster border border-navy/15 text-xs outline-none"
            />
          </div>
          <div className="lg:col-span-1">
            <label className="text-[11px] font-semibold text-[#4A5568]">Budget (INR)</label>
            <input aria-label="Maximum budget in INR"
              type="number"
              value={form.budgetMax}
              onChange={(e) => setForm({ ...form, budgetMax: Number(e.target.value) || 15000000 })}
              className="mt-1 w-full h-10 px-3 rounded-xl bg-alabaster border border-navy/15 text-xs outline-none tabular-nums"
            />
          </div>
          <button
            type="submit"
            disabled={adding}
            className="h-10 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Add Lead
          </button>
        </form>

        <div className="bg-white rounded-3xl border border-navy/8 overflow-x-auto">
          <div className="p-5 border-b border-navy/8 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-semibold text-navy">
              Active Leads Pipeline ({leads.length})
            </h3>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#64748B] font-medium">WhatsApp Template:</span>
              {(["en", "gu", "hi"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setWaLang(code)}
                  className={`px-2.5 py-1 rounded-full font-semibold transition-colors ${
                    waLang === code
                      ? "bg-emerald-600 text-white"
                      : "bg-alabaster text-[#4A5568] hover:bg-navy/10"
                  }`}
                >
                  {code === "en" ? "EN" : code === "gu" ? "ગુજરાતી" : "हिन्दी"}
                </button>
              ))}
            </div>
          </div>
          <table className="w-full text-left text-xs min-w-210">
            <thead className="bg-alabaster text-[#64748B] uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Lead</th>
                <th className="py-3 px-4">Interest</th>
                <th className="py-3 px-4">Est. Value</th>
                <th className="py-3 px-4">Assigned Advisor</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4 text-right">Follow-Up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/6">
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-navy">{lead.name}</div>
                    <div className="text-[#64748B]">{lead.city}</div>
                  </td>
                  <td className="py-3 px-4">{lead.interest}</td>
                  <td className="py-3 px-4 font-semibold tabular-nums">{formatINR(lead.value, true)}</td>
                  <td className="py-3 px-4">
                    <select aria-label="Assign sales advisor"
                      value={lead.rep}
                      onChange={(e) => {
                        const rep = e.target.value;
                        const repObj = SEED_SALES_REPS.find((r) => r.full_name === rep);
                        setLeads((prev) =>
                          prev.map((l) => (l.id === lead.id ? { ...l, rep } : l))
                        );
                        patchLead(lead.id, { assignedRepId: repObj?.id ?? null });
                        toast.success(`Assigned ${lead.name} to ${rep}`);
                      }}
                      className="h-8 px-2 rounded-lg border border-navy/15 text-xs"
                    >
                      {SEED_SALES_REPS.map((r) => (
                        <option key={r.id} value={r.full_name}>{r.full_name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <select aria-label="Select lead stage"
                      value={lead.stage}
                      onChange={(e) => {
                        const stage = e.target.value;
                        setLeads((prev) =>
                          prev.map((l) => (l.id === lead.id ? { ...l, stage } : l))
                        );
                        patchLead(lead.id, { stage });
                        toast.success(`Updated stage for ${lead.name}`);
                      }}
                      className="h-8 px-2 rounded-lg border border-navy/15 text-xs"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="site_visit_done">Site Visit Done</option>
                      <option value="negotiation">Negotiation</option>
                      <option value="booked">Booked</option>
                      <option value="lost">Lost</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <a
                      href={buildLeadWhatsAppUrl(lead.phone, lead.name, lead.interest, waLang)}
                      target="_blank"
                      rel="noreferrer"
                      className="h-8 px-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp ({waLang.toUpperCase()})
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
