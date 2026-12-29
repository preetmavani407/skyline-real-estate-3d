"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Box,
  Building2,
  Calendar,
  ChevronDown,
  Compass,
  Cpu,
  Dumbbell,
  Layers,
  Leaf,
  Lock,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Trees,
  Waves,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-providers";
import { ProjectCard } from "@/components/shared/project-card";
import {
  SEED_APARTMENTS,
  SEED_FAQS,
  SEED_TESTIMONIALS,
} from "@/lib/data/seed";
import type { Project } from "@/types/database";
import { formatINR } from "@/lib/utils";

const BuildingPreviewMini = dynamic(
  () =>
    import("@/components/3d/building-preview-mini").then(
      (m) => m.BuildingPreviewMini
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-95 rounded-3xl bg-navy-deep border border-gold/25 flex items-center justify-center text-gold-light text-xs">
        Initializing 3D Architectural Viewport…
      </div>
    ),
  }
);

export function HomeClient({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const { t, language, addRecentSearch } = useApp();
  const { scrollY } = useScroll();
  const heroImgY = useTransform(scrollY, [0, 700], [0, 110]);
  const heroImgScale = useTransform(scrollY, [0, 700], [1.03, 1.12]);

  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const [bhk, setBhk] = useState("all");
  const [budget, setBudget] = useState("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [submittingNews, setSubmittingNews] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string; subtitle: string } | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (query.trim()) {
      sp.set("q", query.trim());
      addRecentSearch(query.trim());
    }
    if (city !== "all") sp.set("city", city);
    if (bhk !== "all") sp.set("bhk", bhk);
    if (budget !== "all") sp.set("maxPrice", budget);
    router.push(`/explore?${sp.toString()}`);
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "newsletter",
          email: newsletterEmail.trim(),
          preferredLanguage: language,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Subscribed to SKYLINE private launch previews.");
      setNewsletterEmail("");
    } catch {
      toast.error("Please enter a valid email address.");
    } finally {
      setSubmittingNews(false);
    }
  };

  const totalUnits = SEED_APARTMENTS.length;
  const availableUnits = SEED_APARTMENTS.filter((a) => a.status === "available").length;

  const bhkCounts = [1, 2, 3, 4].map((num) => ({
    bhk: num,
    count: SEED_APARTMENTS.filter((a) => a.bhk === num && a.status === "available").length,
    minPrice: Math.min(
      ...SEED_APARTMENTS.filter((a) => a.bhk === num).map((a) => a.total_price)
    ),
  }));

  return (
    <div className="bg-alabaster text-charcoal">
      {/* 1. CINEMATIC HERO */}
      <section className="relative min-h-svh flex flex-col justify-between bg-navy-deep text-white overflow-hidden">
        <motion.img
          src="/images/hero-skyline.jpg"
          alt="SKYLINE Luxury High-Rise Architecture"
          style={{ y: heroImgY, scale: heroImgScale }}
          className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#070D19]/80 via-[#070D19]/45 to-[#070D19]/92" />
        <div className="absolute inset-0 bg-linear-to-r from-[#070D19]/85 via-transparent to-[#070D19]/30" />

        <div className="max-w-360 w-full mx-auto px-4 sm:px-6 lg:px-8 pt-36 sm:pt-44 pb-10 relative z-10 flex-1 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-dark text-[11px] uppercase tracking-[0.2em] text-gold-light font-semibold mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-gold" />
              {t.hero.badge}
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[68px] font-semibold tracking-tight leading-[1.05] text-white">
              {t.hero.headline}
            </h1>

            <p className="mt-5 text-lg sm:text-xl text-gold-light font-medium tracking-[0.06em]">
              {t.hero.subtitle}
            </p>

            <p className="mt-3 text-sm sm:text-base text-white/75 max-w-xl leading-relaxed">
              Navigate real-time 3D residential towers floor by floor, inspect
              Vastu-aligned unit availability live, compare INR pricing plans,
              and lock your exact apartment atomically online.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/explorer-3d"
                className="h-12 px-7 rounded-full bg-gold hover:bg-gold-light text-navy text-xs sm:text-sm font-bold tracking-widest inline-flex items-center gap-2 transition-all shadow-xl shadow-[#C9A96E]/25"
              >
                <Box className="w-4 h-4" />
                {t.hero.primaryCta}
              </Link>
              <Link
                href="/explore"
                className="h-12 px-7 rounded-full border border-white/30 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-xs sm:text-sm font-semibold tracking-widest inline-flex items-center gap-2 transition-all"
              >
                {t.hero.secondaryCta}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* 2. SMART PROPERTY SEARCH BAR */}
          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18 }}
            className="mt-12 glass-dark rounded-3xl p-3 sm:p-4 max-w-5xl border border-gold/30 shadow-2xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
              <div className="md:col-span-4 relative flex items-center bg-white/8 rounded-2xl px-3.5 h-12 border border-white/10">
                <Search className="w-4 h-4 text-gold shrink-0 mr-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="w-full bg-transparent text-sm text-white placeholder:text-white/50 outline-none"
                />
              </div>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="City"
                className="md:col-span-2 h-12 px-3.5 rounded-2xl bg-white/8 border border-white/10 text-sm text-white outline-none cursor-pointer"
              >
                <option value="all" className="bg-navy">{t.hero.allCities}</option>
                <option value="Ahmedabad" className="bg-navy">Ahmedabad</option>
                <option value="Mumbai" className="bg-navy">Mumbai</option>
                <option value="Gandhinagar" className="bg-navy">GIFT City</option>
                <option value="Bengaluru" className="bg-navy">Bengaluru</option>
              </select>
              <select
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
                aria-label="BHK"
                className="md:col-span-2 h-12 px-3.5 rounded-2xl bg-white/8 border border-white/10 text-sm text-white outline-none cursor-pointer"
              >
                <option value="all" className="bg-navy">{t.hero.allBhk}</option>
                <option value="1" className="bg-navy">1 BHK</option>
                <option value="2" className="bg-navy">2 BHK</option>
                <option value="3" className="bg-navy">3 BHK</option>
                <option value="4" className="bg-navy">4 BHK</option>
              </select>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                aria-label="Budget"
                className="md:col-span-2 h-12 px-3.5 rounded-2xl bg-white/8 border border-white/10 text-sm text-white outline-none cursor-pointer"
              >
                <option value="all" className="bg-navy">{t.hero.anyBudget}</option>
                <option value="15000000" className="bg-navy">Up to ₹1.5 Cr</option>
                <option value="30000000" className="bg-navy">Up to ₹3 Cr</option>
                <option value="60000000" className="bg-navy">Up to ₹6 Cr</option>
                <option value="150000000" className="bg-navy">Up to ₹15 Cr</option>
              </select>
              <button
                type="submit"
                className="md:col-span-2 h-12 rounded-2xl bg-gold hover:bg-gold-light text-navy text-sm font-bold transition-colors"
              >
                {t.hero.searchButton}
              </button>
            </div>
          </motion.form>
        </div>

        {/* Hero KPI Ribbon */}
        <div className="relative z-10 border-t border-white/10 bg-navy-deep/75 backdrop-blur-md">
          <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { k: `${projects.length} Flagships`, v: "Ahmedabad · Mumbai · GIFT · Bengaluru" },
              { k: `${availableUnits} / ${totalUnits}`, v: "Live Tracked Apartments" },
              { k: "6 3D Modes", v: "Exploded, Cutaway & Availability" },
              { k: "100% RERA", v: "Verified Project Disclosures" },
            ].map((item) => (
              <div key={item.k}>
                <div className="font-display text-xl sm:text-2xl font-semibold text-gold-light tabular-nums">
                  {item.k}
                </div>
                <div className="text-xs text-white/60 mt-0.5">{item.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PROJECTS */}
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
              Curated Portfolio
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy mt-2">
              {t.sections.featuredProjects}
            </h2>
            <p className="text-sm text-[#4A5568] mt-2">
              {t.sections.featuredProjectsSub}
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-dark"
          >
            {t.common.viewAll} Projects <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>

      {/* 3B. ARCHITECTURAL STORYTELLING & CURATED GALLERY */}
      <section className="bg-white border-t border-navy/8 py-20">
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5 space-y-5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
                Architectural Philosophy
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy leading-[1.12]">
                Designed Around Altitude, Natural Light &amp; Acoustic Calm.
              </h2>
              <p className="text-sm text-[#4A5568] leading-relaxed">
                Every SKYLINE development pairs sculptural facades, generous
                corner glazing, and Vastu-conscious floor plates with real-time
                digital transparency—letting buyers verify sun direction, floor
                elevation, carpet dimensions, and final pricing long before a
                site visit.
              </p>
              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-navy/10">
                <div>
                  <div className="font-display text-2xl font-semibold text-navy tabular-nums">11.5 ft</div>
                  <div className="text-[11px] text-[#64748B]">Floor-to-Slab</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-semibold text-navy tabular-nums">270°</div>
                  <div className="text-[11px] text-[#64748B]">Corner Vistas</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-semibold text-navy tabular-nums">IGBC</div>
                  <div className="text-[11px] text-[#64748B]">Gold Certified</div>
                </div>
              </div>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-dark pt-1"
              >
                Explore Our Architectural Craft <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              {[
                { src: "/images/project-celestia.jpg", title: "SKYLINE CELESTIA", subtitle: "Worli Sea Face · Waterfront Residences" },
                { src: "/images/interior-bedroom.jpg", title: "Show Suite Interiors", subtitle: "Fluted Walnut & Statuario Marble" },
                { src: "/images/project-aurelia.jpg", title: "SKYLINE AURELIA", subtitle: "GIFT City · Limestone Podium Courtyard" },
                { src: "/images/project-verde.jpg", title: "SKYLINE VERDE", subtitle: "Indiranagar · Biophilic Sky Terraces" },
              ].map((img, i) => (
                <button
                  key={img.title}
                  type="button"
                  onClick={() => setLightboxImage(img)}
                  className={`group relative overflow-hidden rounded-3xl text-left border border-navy/8 ${
                    i % 3 === 0 ? "aspect-4/3" : "aspect-5/4"
                  }`}
                >
                  <img
                    src={img.src}
                    alt={img.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#070D19]/85 via-transparent to-transparent opacity-85 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <div className="text-xs font-semibold">{img.title}</div>
                    <div className="text-[10px] text-gold-light">{img.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Curated Luxury Collections */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
              {t.sections.collections}
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
              {[
                { name: "Ultra Luxury", note: "Worli & SG Highway Penthouses", href: "/explore?maxPrice=150000000" },
                { name: "Skyline Signature", note: "Flagship 3 & 4 BHK Towers", href: "/flats?bhk=3" },
                { name: "Green Living", note: "Biophilic Terrace Residences", href: "/explore?city=Bengaluru" },
                { name: "Executive Suites", note: "GIFT City Smart Homes", href: "/explore?city=Gandhinagar" },
              ].map((col) => (
                <Link
                  key={col.name}
                  href={col.href}
                  className="p-5 rounded-2xl bg-alabaster border border-navy/8 hover:border-gold transition-colors group"
                >
                  <div className="font-display text-lg font-semibold text-navy group-hover:text-gold-dark transition-colors">
                    {col.name}
                  </div>
                  <div className="text-xs text-[#64748B] mt-1">{col.note}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. SIGNATURE INTERACTIVE 3D PREVIEW */}
      <section className="bg-navy text-white py-20 border-y border-gold/20">
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
              Signature Technology
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.15]">
              {t.sections.interactive3dTitle}
            </h2>
            <p className="text-sm sm:text-base text-white/70 leading-relaxed">
              {t.sections.interactive3dSub}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              {[
                { label: "Full Building", desc: "360° orbit & shadow study" },
                { label: "Exploded View", desc: "Vertical floor separation" },
                { label: "Floor Cutaway", desc: "Suite-level inspection" },
                { label: "Live Status Colors", desc: "Green · Red · Grey · Amber" },
              ].map((m) => (
                <div
                  key={m.label}
                  className="p-3.5 rounded-2xl bg-white/5 border border-white/10"
                >
                  <div className="text-xs font-semibold text-gold-light">
                    {m.label}
                  </div>
                  <div className="text-[11px] text-white/60 mt-1">{m.desc}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/explorer-3d"
                className="h-11 px-6 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold tracking-wide inline-flex items-center gap-2 transition-colors"
              >
                <Box className="w-4 h-4" /> Open Full 3D Explorer
              </Link>
              <Link
                href="/apartment-3d"
                className="h-11 px-6 rounded-full border border-white/25 hover:border-gold text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                3D Apartment Interiors
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 h-115">
            <BuildingPreviewMini />
          </div>
        </div>
      </section>

      {/* 5. EXPLORE BY BHK & COLLECTIONS */}
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-16">
        <div>
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
                Unit Configurations
              </p>
              <h2 className="font-display text-3xl font-semibold text-navy mt-1">
                {t.sections.exploreByBhk}
              </h2>
            </div>
            <Link href="/flats" className="text-sm font-semibold text-gold-dark hover:underline">
              Browse All Flats →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {bhkCounts.map((item) => (
              <Link
                key={item.bhk}
                href={`/flats?bhk=${item.bhk}`}
                className="group p-6 rounded-3xl bg-white border border-navy/8 hover:border-gold transition-all shadow-sm"
              >
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-dark">
                  Available: {item.count} units
                </div>
                <div className="font-display text-3xl font-semibold text-navy mt-2 group-hover:text-gold-dark transition-colors">
                  {item.bhk} BHK
                </div>
                <div className="text-xs text-[#64748B] mt-2 tabular-nums">
                  From {formatINR(item.minPrice, true)}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Featured Locations */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
            Strategic Corridors
          </p>
          <h2 className="font-display text-3xl font-semibold text-navy mt-1 mb-8">
            {t.sections.locations}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {projects.map((p) => (
              <Link
                key={p.city}
                href={`/explore?city=${encodeURIComponent(p.city)}`}
                className="group relative aspect-4/3 rounded-3xl overflow-hidden bg-navy"
              >
                <img
                  src={p.hero_image_url}
                  alt={p.city}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#070D19]/90 via-[#070D19]/25 to-transparent" />
                <div className="absolute bottom-5 left-5 text-white">
                  <div className="flex items-center gap-1 text-xs text-gold-light">
                    <MapPin className="w-3.5 h-3.5" /> {p.locality}
                  </div>
                  <div className="font-display text-2xl font-semibold mt-0.5">
                    {p.city}
                  </div>
                  <div className="text-xs text-white/75 mt-1 tabular-nums">
                    {p.available_apartments} Available Residences
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. AMENITIES & WHY CHOOSE SKYLINE */}
      <section className="bg-beige border-y border-navy/8 py-20">
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
              Elevated Lifestyle
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy mt-2">
              {t.sections.amenitiesTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
              {[
                { icon: Waves, title: "Infinity Sky Pool", desc: "Temperature-controlled rooftop deck" },
                { icon: Dumbbell, title: "Panoramic Wellness", desc: "Fitness studio, Pilates & spa" },
                { icon: Trees, title: "Botanical Sky Gardens", desc: "Double-height landscaped terraces" },
                { icon: Cpu, title: "KNX Smart Living", desc: "Voice & app home automation" },
                { icon: ShieldCheck, title: "5-Tier Security", desc: "Biometric lobby & ANPR gates" },
                { icon: Leaf, title: "Net-Zero Systems", desc: "Solar array & EV fast chargers" },
              ].map((a) => {
                const Icon = a.icon;
                return (
                  <div
                    key={a.title}
                    className="p-4 rounded-2xl bg-white border border-navy/8 flex items-start gap-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-navy text-gold-light flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-navy">{a.title}</div>
                      <div className="text-xs text-[#64748B] mt-0.5">{a.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <Link
              href="/amenities"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-dark"
            >
              Explore All 12 Amenities <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-6 bg-navy text-white rounded-3xl p-8 border border-gold/25">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
              Built for Trust
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-2">
              {t.sections.whySkyline}
            </h2>
            <div className="space-y-5 mt-7">
              {[
                {
                  icon: Lock,
                  title: "Atomic Double-Booking Protection",
                  desc: "PostgreSQL row locks, advisory locks, and unique partial indexes guarantee zero overlapping reservations.",
                },
                {
                  icon: Box,
                  title: "True Real-Time 3D Inspection",
                  desc: "Inspect exact floor heights, balcony overhangs, Vastu orientation, and sun paths before booking.",
                },
                {
                  icon: ShieldCheck,
                  title: "Server-Verified Razorpay Payments",
                  desc: "HMAC SHA-256 signature validation, idempotent webhooks, and downloadable payment receipts.",
                },
                {
                  icon: Building2,
                  title: "Full RERA & Pricing Transparency",
                  desc: "Every base price, floor-rise charge, PLC, estimated GST, and stamp duty is disclosed upfront in INR.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-gold/15 border border-gold/35 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-gold-light" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                      <p className="text-xs text-white/65 mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. HOW IT WORKS + COMPARE + VIRTUAL TOUR */}
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-16">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark text-center">
            End-to-End Flow
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy text-center mt-2">
            {t.sections.howItWorks}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mt-10">
            {[
              { step: "01", icon: Compass, title: "Discover", desc: "Filter by city, BHK, budget, possession, or map location." },
              { step: "02", icon: Layers, title: "Visualize in 3D", desc: "Explore towers, explode floors, inspect interiors & 360° tours." },
              { step: "03", icon: Scale, title: "Compare & Select", desc: "Check carpet area, ₹/sq.ft, EMI estimates & live availability." },
              { step: "04", icon: Calendar, title: "Reserve & Pay", desc: "Lock your flat atomically, verify via Razorpay & download receipt." },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="p-6 rounded-3xl bg-white border border-navy/8 relative">
                  <span className="font-display text-4xl font-semibold text-gold/35">
                    {s.step}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-alabaster border border-navy/10 flex items-center justify-center my-4">
                    <Icon className="w-5 h-5 text-gold-dark" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-navy">
                    {s.title}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dual Spotlight: Virtual Tour + Property Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Link
            href="/virtual-tour"
            className="group relative rounded-3xl overflow-hidden min-h-75 p-8 flex flex-col justify-end text-white"
          >
            <img
              src="/images/interior-bedroom.jpg"
              alt="360 Virtual Property Tour"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-linear-to-t from-[#070D19] via-[#070D19]/55 to-transparent" />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-gold-light font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> Interactive Panorama
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-2">
                {t.sections.virtualTours}
              </h3>
              <p className="text-sm text-white/75 mt-1 max-w-md">
                Step inside furnished show suites with clickable room hotspots and fullscreen navigation.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-gold-light">
                Launch 360° Tour <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          <Link
            href="/compare"
            className="group relative rounded-3xl overflow-hidden min-h-75 p-8 flex flex-col justify-end bg-navy text-white border border-gold/25"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_15%,rgba(201,169,110,0.22),transparent_60%)]" />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-gold-light font-semibold">
                <Scale className="w-3.5 h-3.5" /> Decision Matrix
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-2">
                Compare Apartments Side-by-Side
              </h3>
              <p className="text-sm text-white/75 mt-1 max-w-md">
                Evaluate up to 4 units across carpet area, ₹/sq.ft rate, Vastu direction, floor rise, parking, and possession date.
              </p>
              <div className="mt-4 flex gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-light">
                  Open Comparison Tool <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* 8. TESTIMONIALS & FAQ */}
      <section className="bg-white border-t border-navy/8 py-20">
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
              Verified Buyers
            </p>
            <h2 className="font-display text-3xl font-semibold text-navy mt-1 mb-8">
              {t.sections.testimonials}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SEED_TESTIMONIALS.map((item) => (
                <div
                  key={item.name}
                  className="p-7 rounded-3xl bg-alabaster border border-navy/8 flex flex-col justify-between gap-5"
                >
                  <p className="text-sm text-[#1F2937] leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="pt-4 border-t border-navy/8">
                    <div className="font-display text-sm font-semibold text-navy">
                      {item.name}
                    </div>
                    <div className="text-xs text-gold-dark mt-0.5">
                      {item.project} · {item.city}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl font-semibold text-navy text-center mb-8">
              {t.sections.faq}
            </h2>
            <div className="space-y-3">
              {SEED_FAQS.slice(0, 5).map((f, idx) => (
                <div
                  key={f.q}
                  className="rounded-2xl border border-navy/10 bg-alabaster overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 text-sm font-semibold text-navy"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        openFaq === idx ? "rotate-180 text-gold-dark" : ""
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-4 text-sm text-[#4A5568] leading-relaxed">
                      {f.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. NEWSLETTER */}
      <section className="bg-navy text-white py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
            Private Registry
          </p>
          <h2 className="font-display text-3xl font-semibold mt-2">
            {t.sections.newsletterTitle}
          </h2>
          <p className="text-sm text-white/70 mt-2">{t.sections.newsletterSub}</p>
          <form
            onSubmit={handleNewsletter}
            className="mt-7 flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 h-12 px-5 rounded-full bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/50 outline-none focus:border-gold"
            />
            <button
              type="submit"
              disabled={submittingNews}
              className="h-12 px-7 rounded-full bg-gold hover:bg-gold-light text-navy text-xs font-bold tracking-wider uppercase transition-colors disabled:opacity-60"
            >
              {submittingNews ? "Joining..." : t.common.subscribe}
            </button>
          </form>
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-50 bg-navy-deep/92 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-3xl overflow-hidden border border-gold/35 bg-navy shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-navy/80 border border-white/25 text-white flex items-center justify-center hover:border-gold"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={lightboxImage.src}
                alt={lightboxImage.title}
                className="w-full max-h-[75vh] object-cover"
              />
              <div className="p-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {lightboxImage.title}
                  </h3>
                  <p className="text-xs text-gold-light">{lightboxImage.subtitle}</p>
                </div>
                <Link
                  href="/gallery"
                  className="px-4 py-2 rounded-full bg-gold text-navy text-xs font-bold shrink-0"
                >
                  Open Full Gallery →
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
