"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  CreditCard,
  FileText,
  Heart,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/bookings", label: "My Bookings", icon: Bookmark },
  { href: "/dashboard/payments", label: "My Payments", icon: CreditCard },
  { href: "/dashboard/documents", label: "My Documents", icon: FileText },
  { href: "/dashboard/wishlist", label: "My Wishlist", icon: Heart },
];

export function DashboardNav() {
  const pathname = usePathname();
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {LINKS.map((l) => {
        const Icon = l.icon;
        const active = pathname === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "h-10 px-4 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition-colors border",
              active
                ? "bg-navy text-gold-light border-navy"
                : "bg-white text-[#4A5568] border-navy/10 hover:border-gold"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {l.label}
          </Link>
        );
      })}
    </div>
  );
}
