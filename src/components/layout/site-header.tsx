"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Box,
  Building2,
  Calculator,
  Calendar,
  ChevronDown,
  Compass,
  Globe,
  Heart,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  Scale,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-providers";
import { createClient } from "@/lib/supabase/client";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Language } from "@/types/database";

const MEGA_EXPLORE = [
  {
    group: "3D & Visualization",
    items: [
      { label: "3D Building Explorer", href: "/explorer-3d", icon: Box, desc: "Interactive towers & 6 modes" },
      { label: "3D Apartment Viewer", href: "/apartment-3d", icon: Sparkles, desc: "Furnished room-by-room view" },
      { label: "Virtual Property Tour", href: "/virtual-tour", icon: Compass, desc: "360° panoramic walkthrough" },
      { label: "2D Floor Plans", href: "/floor-plan", icon: LayoutGrid, desc: "Measured architectural CAD" },
    ],
  },
  {
    group: "Discovery & Selection",
    items: [
      { label: "Explore Properties", href: "/explore", icon: Layers, desc: "Global search, filters & map" },
      { label: "All Projects", href: "/projects", icon: Building2, desc: "RERA-verified developments" },
      { label: "Tower Selection", href: "/towers", icon: Building2, desc: "Compare towers & live stacks" },
      { label: "Floor Selection", href: "/floors", icon: Layers, desc: "Floor-wise availability" },
      { label: "Flat Selection", href: "/flats", icon: LayoutGrid, desc: "Filter 1–4 BHK residences" },
    ],
  },
  {
    group: "Tools & Lifestyle",
    items: [
      { label: "EMI Calculator", href: "/emi-calculator", icon: Calculator, desc: "Home loan & amortization" },
      { label: "Pricing & Plans", href: "/pricing", icon: ShieldCheck, desc: "CLP, DPP & GST breakdown" },
      { label: "Compare Properties", href: "/compare", icon: Scale, desc: "Side-by-side unit matrix" },
      { label: "Amenities & Gallery", href: "/amenities", icon: Sparkles, desc: "Clubhouse, pool & photos" },
      { label: "Schedule Site Visit", href: "/site-visit", icon: Calendar, desc: "Conflict-free appointments" },
    ],
  },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { language, setLanguage, t, wishlistIds } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<{
    kind: "mega" | "dash" | "lang" | "mobile" | null;
    path: string;
  }>({ kind: null, path: pathname });
  const [authEmail, setAuthEmail] = useState<string | null>(null);

  const megaOpen = openMenu.kind === "mega" && openMenu.path === pathname;
  const dashOpen = openMenu.kind === "dash" && openMenu.path === pathname;
  const langOpen = openMenu.kind === "lang" && openMenu.path === pathname;
  const mobileOpen = openMenu.kind === "mobile" && openMenu.path === pathname;

  const toggleMenu = (kind: "mega" | "dash" | "lang" | "mobile") => {
    setOpenMenu((prev) =>
      prev.kind === kind && prev.path === pathname
        ? { kind: null, path: pathname }
        : { kind, path: pathname }
    );
  };
  const closeMenus = () => setOpenMenu({ kind: null, path: pathname });

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setAuthEmail(data.user?.email ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthEmail(session?.user?.email ?? null);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setAuthEmail(null);
    toast.success("Signed out safely.");
  };

  const isHeroDark = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solidHeader = scrolled || !isHeroDark || megaOpen || mobileOpen;

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 no-print",
        solidHeader
          ? "bg-navy/95 backdrop-blur-xl border-b border-gold/20 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.65)]"
          : "bg-linear-to-b from-[#070D19]/85 via-[#070D19]/45 to-transparent border-b border-white/10"
      )}
    >
      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-9 h-9 rounded-lg border border-gold/60 bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
            <svg
              viewBox="0 0 28 28"
              className="w-5 h-5 text-gold-light"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M4 24V10l6-4v18M10 24V4l8 3v17M18 24V11l6-2v15" />
              <path d="M2 24h24" />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[17px] tracking-[0.26em] font-semibold text-white">
              SKYLINE
            </span>
            <span className="text-[9px] tracking-[0.22em] uppercase text-gold mt-1 hidden sm:block">
              3D Residences
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          <button
            type="button"
            onClick={() => toggleMenu("mega")}
            className={cn(
              "px-3 py-2 rounded-full text-[13px] font-medium flex items-center gap-1 transition-colors",
              megaOpen
                ? "text-gold-light bg-white/10"
                : "text-white/85 hover:text-gold-light"
            )}
          >
            {t.nav.explore}
            <ChevronDown
              className={cn(
                "w-3.5 h-3.5 transition-transform",
                megaOpen && "rotate-180"
              )}
            />
          </button>

          <Link
            href="/projects"
            className={cn(
              "px-3 py-2 rounded-full text-[13px] font-medium transition-colors",
              pathname.startsWith("/projects")
                ? "text-gold-light bg-white/10"
                : "text-white/85 hover:text-gold-light"
            )}
          >
            {t.nav.projects}
          </Link>

          <Link
            href="/explorer-3d"
            className={cn(
              "px-3.5 py-2 rounded-full text-[13px] font-medium flex items-center gap-1.5 transition-colors border",
              pathname.startsWith("/explorer-3d")
                ? "border-gold text-gold-light bg-gold/15"
                : "border-gold/35 text-gold-light hover:bg-gold/10"
            )}
          >
            <Box className="w-3.5 h-3.5" />
            {t.nav.explorer3d}
          </Link>

          <Link
            href="/flats"
            className={cn(
              "px-3 py-2 rounded-full text-[13px] font-medium transition-colors",
              pathname.startsWith("/flats")
                ? "text-gold-light bg-white/10"
                : "text-white/85 hover:text-gold-light"
            )}
          >
            {t.nav.flats}
          </Link>

          <Link
            href="/emi-calculator"
            className={cn(
              "px-3 py-2 rounded-full text-[13px] font-medium transition-colors",
              pathname === "/emi-calculator"
                ? "text-gold-light bg-white/10"
                : "text-white/85 hover:text-gold-light"
            )}
          >
            {t.nav.emiCalculator}
          </Link>

          <Link
            href="/site-visit"
            className={cn(
              "px-3 py-2 rounded-full text-[13px] font-medium transition-colors",
              pathname === "/site-visit"
                ? "text-gold-light bg-white/10"
                : "text-white/85 hover:text-gold-light"
            )}
          >
            {t.nav.siteVisit}
          </Link>

          {/* Portals Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("dash")}
              className="px-3 py-2 rounded-full text-[13px] font-medium text-white/85 hover:text-gold-light flex items-center gap-1 transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Portals
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <AnimatePresence>
              {dashOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-navy border border-gold/25 shadow-2xl p-2 z-50"
                >
                  {[
                    { label: "Customer Dashboard", href: "/dashboard" },
                    { label: "Admin Control Center", href: "/admin" },
                    { label: "Builder Dashboard", href: "/builder" },
                    { label: "Sales Team Dashboard", href: "/sales" },
                    { label: "My Bookings", href: "/dashboard/bookings" },
                    { label: "My Wishlist", href: "/dashboard/wishlist" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block px-3.5 py-2.5 rounded-xl text-[13px] text-white/85 hover:text-gold-light hover:bg-white/5 transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("lang")}
              aria-label="Select language"
              className="h-9 px-2.5 rounded-full border border-white/15 bg-white/5 hover:border-gold/50 text-white/90 text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-gold" />
              <span className="hidden sm:inline">{LANGUAGE_LABELS[language].native}</span>
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 mt-2 w-40 rounded-xl bg-navy border border-gold/25 shadow-2xl p-1.5 z-50"
                >
                  {(["en", "gu", "hi"] as Language[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setLanguage(lang);
                        closeMenus();
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors",
                        language === lang
                          ? "bg-gold/20 text-gold-light"
                          : "text-white/80 hover:bg-white/5"
                      )}
                    >
                      <span>{LANGUAGE_LABELS[lang].name}</span>
                      <span className="opacity-75">{LANGUAGE_LABELS[lang].native}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/dashboard/wishlist"
            aria-label="Wishlist"
            className="hidden sm:flex relative h-9 w-9 rounded-full border border-white/15 bg-white/5 hover:border-gold/50 items-center justify-center text-white/85 hover:text-gold-light transition-colors"
          >
            <Heart className="w-4 h-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gold text-navy text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {authEmail ? (
            <button
              type="button"
              onClick={handleSignOut}
              title={`Sign out (${authEmail})`}
              className="hidden sm:flex h-9 px-3.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 hover:bg-emerald-500/20 items-center gap-1.5 text-xs font-medium text-emerald-300 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden xl:inline max-w-27.5 truncate">
                {authEmail.split("@")[0]}
              </span>
            </button>
          ) : (
            <Link
              href="/login"
              className="hidden sm:flex h-9 px-3.5 rounded-full border border-white/15 bg-white/5 hover:border-gold/50 items-center gap-1.5 text-xs font-medium text-white/90 hover:text-gold-light transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">{t.nav.login}</span>
            </Link>
          )}

          <Link
            href="/booking"
            className="hidden md:inline-flex h-9 px-4 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-semibold tracking-wide items-center transition-colors shadow-lg shadow-[#C9A96E]/20"
          >
            {t.nav.bookNow}
          </Link>

          <button
            type="button"
            onClick={() => toggleMenu("mobile")}
            aria-label="Toggle Menu"
            className="lg:hidden h-9 w-9 rounded-full border border-white/15 bg-white/5 flex items-center justify-center text-white"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="hidden lg:block bg-navy-deep border-b border-gold/25 shadow-2xl"
          >
            <div className="max-w-360 mx-auto px-8 py-8 grid grid-cols-12 gap-8">
              <div className="col-span-9 grid grid-cols-3 gap-8">
                {MEGA_EXPLORE.map((col) => (
                  <div key={col.group}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold mb-4">
                      {col.group}
                    </p>
                    <div className="space-y-1">
                      {col.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center shrink-0 group-hover:bg-gold/20">
                              <Icon className="w-4 h-4 text-gold-light" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-white group-hover:text-gold-light transition-colors">
                                {item.label}
                              </div>
                              <div className="text-xs text-white/55">
                                {item.desc}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="col-span-3 rounded-2xl overflow-hidden relative border border-gold/25 min-h-60 flex flex-col justify-end p-5">
                <img
                  src="/images/hero-skyline.jpg"
                  alt="SKYLINE Residency"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#070D19] via-[#070D19]/60 to-transparent" />
                <div className="relative z-10">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-gold-light font-semibold">
                    Flagship Tower
                  </span>
                  <h4 className="font-display text-lg font-semibold text-white mt-1">
                    SKYLINE RESIDENCY
                  </h4>
                  <p className="text-xs text-white/75 mt-1">
                    Tower A · 15 Floors · Live 3D Inventory
                  </p>
                  <Link
                    href="/explorer-3d?project=skyline-residency"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-light hover:underline"
                  >
                    Launch 3D Explorer →
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-navy-deep border-t border-white/10 max-h-[82vh] overflow-y-auto"
          >
            <div className="px-5 py-6 space-y-6">
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/explorer-3d"
                  className="px-4 py-3 rounded-xl bg-gold text-navy text-sm font-semibold text-center"
                >
                  {t.nav.explorer3d}
                </Link>
                <Link
                  href="/booking"
                  className="px-4 py-3 rounded-xl border border-gold/50 text-gold-light text-sm font-semibold text-center"
                >
                  {t.nav.bookNow}
                </Link>
              </div>
              {MEGA_EXPLORE.map((col) => (
                <div key={col.group}>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-gold mb-2">
                    {col.group}
                  </p>
                  <div className="grid grid-cols-1 gap-1">
                    {col.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="px-3 py-2.5 rounded-lg text-sm text-white/85 hover:bg-white/5"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-gold mb-2">
                  Portals & Account
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {[
                    ["Dashboard", "/dashboard"],
                    ["Bookings", "/dashboard/bookings"],
                    ["Admin", "/admin"],
                    ["Builder", "/builder"],
                    ["Sales", "/sales"],
                    ["Sign In", "/login"],
                    ["Register", "/register"],
                    ["About", "/about"],
                    ["Contact", "/contact"],
                    ["Gallery", "/gallery"],
                  ].map(([label, href]) => (
                    <Link
                      key={href}
                      href={href}
                      className="px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/5"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
