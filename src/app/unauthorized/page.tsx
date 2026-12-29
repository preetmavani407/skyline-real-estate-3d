import Link from "next/link";
import { ShieldOff } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-navy text-white flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-500/15 border border-red-400/35 flex items-center justify-center mb-5">
        <ShieldOff className="w-8 h-8 text-red-400" />
      </div>
      <h1 className="font-display text-3xl font-semibold">Access Restricted</h1>
      <p className="text-sm text-white/65 max-w-md mt-2">
        Your current role does not have permission to access this portal. Sign in with an authorized account or return home.
      </p>
      <div className="flex gap-3 mt-6">
        <Link href="/" className="h-10 px-6 rounded-full bg-gold text-navy text-xs font-bold flex items-center">
          Return Home
        </Link>
        <Link href="/login" className="h-10 px-6 rounded-full border border-white/25 text-white text-xs font-semibold flex items-center">
          Sign In
        </Link>
      </div>
    </div>
  );
}
