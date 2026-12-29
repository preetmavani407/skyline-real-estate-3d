"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validation";

export default function RegisterPage() {
  const supabase = createClient();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "Ahmedabad",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please review form fields");
      return;
    }

    if (!supabase) {
      setError(
        "Supabase Auth is not configured in .env.local. Add credentials to register verified user accounts."
      );
      return;
    }

    setLoading(true);
    const { error: signErr } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: parsed.data.fullName,
          phone: parsed.data.phone,
          city: parsed.data.city,
        },
      },
    });
    setLoading(false);

    if (signErr) {
      setError(signErr.message);
      return;
    }
    setDone(true);
    toast.success("Account created. Verify your email address to sign in.");
  };

  return (
    <div className="min-h-screen pt-27.5 pb-20 bg-navy flex items-center justify-center px-4">
      <div className="w-full max-w-lg bg-white rounded-3xl p-8 shadow-2xl border border-gold/25 space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-navy text-gold-light flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-navy">
            Create SKYLINE Account
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Role is strictly defaulted to Customer via database trigger.
          </p>
        </div>

        {done ? (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
            <p className="text-sm font-semibold text-emerald-900">
              Verification Email Sent
            </p>
            <p className="text-xs text-emerald-800">
              Confirm your inbox link to activate your account and reserve apartments online.
            </p>
            <Link href="/login" className="inline-block mt-2 text-xs font-bold text-navy underline">
              Proceed to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">Full Name</label>
                <input aria-label="Full name"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="mt-1 w-full h-10 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">Indian Mobile</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="9825012345"
                  className="mt-1 w-full h-10 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">Email</label>
                <input aria-label="Email address"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full h-10 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">City</label>
                <input aria-label="City"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="mt-1 w-full h-10 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">Password</label>
                <input aria-label="Password"
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="mt-1 w-full h-10 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A5568]">Confirm Password</label>
                <input aria-label="Confirm password"
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="mt-1 w-full h-10 px-3.5 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
                />
              </div>
            </div>
            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-gold hover:bg-gold-light text-navy text-sm font-bold transition-colors disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-[#64748B]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-navy hover:text-gold-dark">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
