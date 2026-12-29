"use client";

import React from "react";
import { STATUS_CONFIG, cn } from "@/lib/utils";
import type { ApartmentStatus } from "@/types/database";

export function StatusBadge({
  status,
  className,
}: {
  status: ApartmentStatus;
  className?: string;
}) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap",
        cfg.bgClass,
        cfg.textClass,
        cfg.borderClass,
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", cfg.dotClass)} />
      {cfg.label}
    </span>
  );
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="pt-29 pb-12 bg-navy text-white relative overflow-hidden border-b border-gold/20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(201,169,110,0.12),transparent_55%)]" />
      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold mb-3">
              {eyebrow}
            </p>
          )}
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.1]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-sm sm:text-base text-white/70 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {children && <div className="flex flex-wrap gap-3 shrink-0">{children}</div>}
      </div>
    </section>
  );
}
