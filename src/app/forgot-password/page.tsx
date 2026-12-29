"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { forgotPasswordSchema } from "@/lib/validation";

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError("Enter a valid email address");
      return;
    }
    if (!supabase) {
      setError("Supabase Auth is not configured in .env.local.");
      return;
    }
    const { error: err } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      { redirectTo: `${window.location.origin}/auth/callback` }
    );
    if (err) {
      setError(err.message);
      return;
    }
    setSent(true);
  };

  return (
    <div className="min-h-screen pt-27.5 pb-20 bg-navy flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-gold/25 space-y-5">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-navy text-gold-light flex items-center justify-center mx-auto mb-4">
            <Mail className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-navy">
            Reset Password
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            We&apos;ll send a secure recovery link to your verified email.
          </p>
        </div>

        {sent ? (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 text-center">
            If an account exists for {email}, a reset link has been dispatched.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full h-11 px-4 rounded-xl bg-alabaster border border-navy/15 text-sm outline-none focus:border-gold"
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button
              type="submit"
              className="w-full h-11 rounded-full bg-gold hover:bg-gold-light text-navy text-sm font-bold"
            >
              Send Reset Link
            </button>
          </form>
        )}

        <p className="text-center text-xs text-[#64748B]">
          <Link href="/login" className="font-semibold text-navy hover:text-gold-dark">
            ← Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
