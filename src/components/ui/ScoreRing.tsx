"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export interface ScoreTheme {
  stroke: string;
  track: string;
  text: string;
  badge: string;
  label: string;
}

export function getScoreTheme(score: number): ScoreTheme {
  if (score >= 75) {
    return {
      stroke: "#10b981",
      track: "#d1fae5",
      text: "text-emerald-700",
      badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
      label: "Strong Fit",
    };
  }
  if (score >= 50) {
    return {
      stroke: "#f59e0b",
      track: "#fef3c7",
      text: "text-amber-700",
      badge: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20",
      label: "Moderate Fit",
    };
  }
  return {
    stroke: "#ef4444",
    track: "#fee2e2",
    text: "text-rose-700",
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20",
    label: "Low Fit",
  };
}

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export function ScoreRing({
  score,
  size = 96,
  strokeWidth = 8,
  showLabel = false,
}: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const [displayScore, setDisplayScore] = useState(0);
  const theme = getScoreTheme(clamped);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;

  useEffect(() => {
    let frame: number;
    const duration = 700;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(clamped * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [clamped]);

  return (
    <div className="inline-flex flex-col items-center gap-1.5 shrink-0">
      <div
        className="relative inline-flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={theme.track}
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={theme.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-bold tabular-nums tracking-tight ${theme.text} ${
              size >= 88 ? "text-xl" : size >= 60 ? "text-sm" : "text-xs"
            }`}
          >
            {displayScore}%
          </span>
        </div>
      </div>
      {showLabel && (
        <span
          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${theme.badge}`}
        >
          {theme.label}
        </span>
      )}
    </div>
  );
}

export function ScoreBadge({
  score,
  suffix = "%",
  size = "md",
}: {
  score: number;
  suffix?: string;
  size?: "sm" | "md";
}) {
  const theme = getScoreTheme(score);
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold tabular-nums rounded-full shrink-0 ${
        theme.badge
      } ${size === "sm" ? "text-xs px-2.5 py-0.5" : "text-sm px-3 py-1"}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: theme.stroke }}
      />
      {score}
      {suffix}
    </span>
  );
}
