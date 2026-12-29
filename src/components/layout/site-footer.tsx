"use client";

import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/app-providers";
import { buildWhatsAppUrl } from "@/lib/utils";

export function SiteFooter() {
  const { t } = useApp();

  return (
    <footer className="bg-navy-deep text-white border-t border-gold/20 no-print">
      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg border border-gold/60 bg-gold/10 flex items-center justify-center">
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
              <div>
                <div className="font-display text-lg tracking-[0.26em] font-semibold">
                  SKYLINE
                </div>
                <div className="text-[11px] text-gold tracking-[0.14em]">
                  {t.brandTagline}
                </div>
              </div>
            </div>
            <p className="text-sm text-white/65 leading-relaxed max-w-sm">
              {t.footer.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" /> RERA Compliant
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-gold-light">
                Razorpay Secured
              </span>
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-4">
              {t.footer.platformHeading}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link href="/explorer-3d" className="hover:text-gold-light">3D Building Explorer</Link></li>
              <li><Link href="/apartment-3d" className="hover:text-gold-light">3D Apartment Viewer</Link></li>
              <li><Link href="/virtual-tour" className="hover:text-gold-light">Virtual Property Tour</Link></li>
              <li><Link href="/floor-plan" className="hover:text-gold-light">2D Floor Plans</Link></li>
              <li><Link href="/towers" className="hover:text-gold-light">Tower Selection</Link></li>
              <li><Link href="/floors" className="hover:text-gold-light">Floor Selection</Link></li>
            </ul>
          </div>

          {/* Marketplace */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-4">
              {t.footer.residencesHeading}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link href="/explore" className="hover:text-gold-light">Explore Properties</Link></li>
              <li><Link href="/projects" className="hover:text-gold-light">All Projects</Link></li>
              <li><Link href="/flats" className="hover:text-gold-light">Flat Inventory</Link></li>
              <li><Link href="/compare" className="hover:text-gold-light">Compare Units</Link></li>
              <li><Link href="/pricing" className="hover:text-gold-light">Pricing & Plans</Link></li>
              <li><Link href="/emi-calculator" className="hover:text-gold-light">EMI Calculator</Link></li>
            </ul>
          </div>

          {/* Portals & Company */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-4">
              {t.footer.companyHeading}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link href="/about" className="hover:text-gold-light">About Us</Link></li>
              <li><Link href="/amenities" className="hover:text-gold-light">Amenities</Link></li>
              <li><Link href="/gallery" className="hover:text-gold-light">Property Gallery</Link></li>
              <li><Link href="/site-visit" className="hover:text-gold-light">Site Visit Booking</Link></li>
              <li><Link href="/faq" className="hover:text-gold-light">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-gold-light">Contact Us</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-4">
              {t.footer.conciergeHeading}
            </h4>
            <div className="flex items-start gap-2.5 text-sm text-white/70">
              <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>SG Highway, Ahmedabad · Worli, Mumbai · Indiranagar, Bengaluru</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-white/70">
              <Phone className="w-4 h-4 text-gold shrink-0" />
              <span className="tabular-nums">+91 98250 12345</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-white/70">
              <Mail className="w-4 h-4 text-gold shrink-0" />
              <span>concierge@skyline.in</span>
            </div>
            <a
              href={buildWhatsAppUrl("Hello SKYLINE Concierge, I would like details on available 3D apartments.")}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              {t.common.whatsappEnquiry}
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} SKYLINE Real Estate Platform India. {t.footer.rights}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/dashboard" className="hover:text-gold-light">Customer Portal</Link>
            <Link href="/admin" className="hover:text-gold-light">Admin</Link>
            <Link href="/builder" className="hover:text-gold-light">Builder</Link>
            <Link href="/sales" className="hover:text-gold-light">Sales</Link>
            <Link href="/privacy-policy" className="hover:text-gold-light">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-gold-light">Terms & Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
