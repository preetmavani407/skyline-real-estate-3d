export default function Loading() {
  return (
    <div className="min-h-screen bg-alabaster pt-18">
      <div className="bg-navy py-16 px-4 sm:px-6 lg:px-8 border-b border-gold/20">
        <div className="max-w-360 mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg border border-gold/60 bg-gold/10 flex items-center justify-center">
              <div className="w-3.5 h-3.5 rounded-full border-2 border-gold/30 border-t-gold-light animate-spin" />
            </div>
            <span className="text-[11px] uppercase tracking-[0.26em] text-gold-light font-semibold">
              Loading SKYLINE Experience
            </span>
          </div>
          <div className="h-10 w-2/3 max-w-lg rounded-2xl bg-white/10" />
          <div className="h-4 w-1/2 max-w-md rounded-full bg-white/8" />
        </div>
      </div>

      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="rounded-3xl overflow-hidden bg-white border border-navy/8 p-5 space-y-4">
            <div className="aspect-4/3 rounded-2xl skeleton-luxury" />
            <div className="h-4 w-2/3 rounded-full skeleton-luxury" />
            <div className="h-3 w-1/2 rounded-full skeleton-luxury" />
            <div className="h-9 w-full rounded-full skeleton-luxury" />
          </div>
        ))}
      </div>
    </div>
  );
}
