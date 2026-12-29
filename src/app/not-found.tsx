import Link from "next/link";
import { ArrowRight, Box } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-navy-deep text-white flex flex-col items-center justify-center px-4 text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(201,169,110,0.16),transparent_60%)]" />
      <div className="relative z-10 max-w-lg">
        <p className="font-display text-7xl sm:text-8xl font-semibold text-gold/80 tracking-tight tabular-nums">
          404
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold mt-3">
          This residence or floor could not be found
        </h1>
        <p className="text-sm text-white/65 mt-3 leading-relaxed">
          The address you entered may have moved or been sold out. Explore live
          projects or step directly into our 3D Building Explorer.
        </p>
        <div className="flex flex-wrap gap-3 justify-center mt-8">
          <Link
            href="/explorer-3d"
            className="h-11 px-6 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold inline-flex items-center gap-2"
          >
            <Box className="w-4 h-4" /> Explore 3D Towers
          </Link>
          <Link
            href="/"
            className="h-11 px-6 rounded-full border border-white/25 hover:border-gold text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            Back to Home <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
