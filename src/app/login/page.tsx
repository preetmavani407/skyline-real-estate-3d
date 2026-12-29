"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validation";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const redirect = sp.get("redirect") ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid credentials");
      return;
    }

    if (!supabase) {
      setError(
        "Supabase Auth is not configured in .env.local. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable live login."
      );
      return;
    }

    setLoading(true);
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setLoading(false);

    if (authErr) {
      setError(authErr.message);
      return;
    }
    toast.success("Signed in successfully.");
    router.push(redirect);
    router.refresh();
  };

  return (
    <div className="min-h-screen pt-27.5 pb-20 bg-navy flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-gold/25 space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-navy text-gold-light flex items-center justify-center mx-auto mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-navy">
            Sign In to SKYLINE
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Access bookings, receipts, documents &amp; role portals
          </p>
        </div>

        {!supabase && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Supabase environment keys not detected. Configure `.env.local` for live session authentication. You can still preview all dashboards via the header Portals menu.
            </span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#4A5568]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs">
              <label className="font-semibold text-[#4A5568]">Password</label>
              <Link href="/forgot-password" className="text-gold-dark font-semibold hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
            />
          </div>

          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-full bg-gold hover:bg-gold-light text-navy text-sm font-bold transition-colors disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-[#64748B]">
          New buyer?{" "}
          <Link href="/register" className="font-semibold text-navy hover:text-gold-dark">
            Create customer account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-navy" />}>
      <LoginForm />
    </Suspense>
  );
}
