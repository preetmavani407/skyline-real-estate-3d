"use client";

import Link from "next/link";
import { PageHero } from "@/components/shared/status-badge";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { ApartmentCard } from "@/components/shared/apartment-card";
import { useApp } from "@/components/providers/app-providers";
import { useLiveCatalog } from "@/lib/hooks/use-live-catalog";

export default function MyWishlistPage() {
  const { apartments } = useLiveCatalog();
  const { wishlistIds } = useApp();
  const saved = wishlistIds
    .map((id) => apartments.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <div>
      <PageHero
        eyebrow="Customer Workspace"
        title="My Saved Residences"
        subtitle="Compare shortlisted apartments side-by-side or move straight into atomic booking."
      />
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <DashboardNav />
        {saved.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-navy/8">
            <h2 className="font-display text-xl font-semibold text-navy">
              Your wishlist is empty
            </h2>
            <Link
              href="/flats"
              className="mt-4 inline-flex h-10 px-6 rounded-full bg-navy text-white text-xs font-semibold items-center"
            >
              Browse Flats
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {saved.map((apt) => (
              <ApartmentCard key={apt.id} apartment={apt} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
