"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { ArrowLeft, LucideIcon } from "lucide-react";
import type { ApplicationStatus } from "@/types";

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.055 },
  },
};

export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
};

export function AnimatedCounter({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frame: number;
    const duration = 650;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function SkeletonList({
  count = 3,
  height = "h-24",
}: {
  count?: number;
  height?: string;
}) {
  return (
    <div className="grid gap-3.5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`${height} bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4`}
        >
          <div className="w-11 h-11 rounded-xl bg-slate-100 animate-pulse shrink-0" />
          <div className="flex-1 space-y-2.5">
            <div className="h-4 bg-slate-100 rounded-md w-1/3 animate-pulse" />
            <div className="h-3 bg-slate-100 rounded-md w-2/3 animate-pulse" />
          </div>
          <div className="w-16 h-7 bg-slate-100 rounded-full animate-pulse shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="text-center py-16 px-6 bg-white rounded-2xl border border-dashed border-slate-300/80 shadow-xs"
    >
      <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center mx-auto mb-4 text-slate-400">
        <Icon size={24} />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
          {description}
        </p>
      )}
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-5 inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
        >
          {actionLabel}
        </Link>
      )}
    </motion.div>
  );
}

const statusConfig: Record<
  ApplicationStatus,
  { label: string; dot: string; pill: string }
> = {
  applied: {
    label: "Applied",
    dot: "bg-indigo-500",
    pill: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20",
  },
  shortlisted: {
    label: "Shortlisted",
    dot: "bg-violet-500",
    pill: "bg-violet-50 text-violet-700 ring-1 ring-violet-600/20",
  },
  interview: {
    label: "Interview",
    dot: "bg-amber-500",
    pill: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20",
  },
  rejected: {
    label: "Rejected",
    dot: "bg-rose-500",
    pill: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20",
  },
  hired: {
    label: "Hired",
    dot: "bg-emerald-500",
    pill: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
  },
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const cfg = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full shrink-0 ${cfg.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export function BackLink({
  href,
  label = "Back",
}: {
  href: string;
  label?: string;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-5 transition-colors"
    >
      <ArrowLeft
        size={15}
        className="transition-transform group-hover:-translate-x-0.5"
      />
      {label}
    </Link>
  );
}
