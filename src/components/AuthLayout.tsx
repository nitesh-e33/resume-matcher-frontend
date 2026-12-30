"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Trophy, CheckCircle2, Zap, ShieldCheck, TrendingUp } from "lucide-react";

const highlights = [
  { icon: Zap, text: "Instant AI resume-to-role compatibility check" },
  { icon: TrendingUp, text: "Track your application stage in real time" },
  { icon: ShieldCheck, text: "Private & secure Khelo Tech hiring portal" },
];

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left: Dark Slate Product Showcase */}
      <div className="hidden lg:flex lg:w-[48%] relative overflow-hidden bg-slate-950 text-white p-12 flex-col justify-between">
        {/* Ambient glows */}
        <motion.div
          className="absolute w-96 h-96 rounded-full bg-indigo-600/25 blur-3xl pointer-events-none"
          animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          style={{ top: "-8%", left: "-5%" }}
        />
        <motion.div
          className="absolute w-96 h-96 rounded-full bg-violet-600/20 blur-3xl pointer-events-none"
          animate={{ x: [0, -35, 0], y: [0, -40, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          style={{ bottom: "-10%", right: "-5%" }}
        />
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        {/* Brand */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Trophy size={18} className="text-emerald-300" />
            </div>
            <div className="leading-tight">
              <span className="text-lg font-bold tracking-tight block">
                Khelo Tech
              </span>
              <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-semibold">
                Careers Portal
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Live Product Preview Card */}
        <div className="relative z-10 my-auto py-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8"
          >
            <h1 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight mb-3">
              Shape the future of
              <br />
              <span className="text-emerald-400">Indian sports tech.</span>
            </h1>
            <p className="text-slate-400 text-sm max-w-md leading-relaxed">
              Apply to open roles at Khelo Tech &amp; Strategy, match your PDF
              resume instantly, and track every stage of your hiring journey.
            </p>
          </motion.div>

          {/* Mini Mockup Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-md p-5 max-w-md shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                  Live AI Evaluation
                </span>
                <p className="text-sm font-semibold text-white mt-0.5">
                  Senior Backend Engineer
                </p>
                <p className="text-xs text-slate-400">candidate_resume.pdf</p>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-sm font-bold tabular-nums">
                91% Fit
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                <span>NestJS, TypeScript &amp; PostgreSQL production experience</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                <span>Strong REST API architecture &amp; system design</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Highlights */}
        <div className="relative z-10 space-y-3 border-t border-white/10 pt-6">
          {highlights.map((item, i) => (
            <motion.div
              key={item.text}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.25 + i * 0.1 }}
              className="flex items-center gap-3 text-xs text-slate-300"
            >
              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-indigo-300">
                <item.icon size={14} />
              </div>
              <span>{item.text}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Right: Clean Form Panel */}
      <div className="w-full lg:w-[52%] flex flex-col justify-center items-center px-6 py-12 relative">
        <div className="lg:hidden mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-slate-950 to-indigo-700 flex items-center justify-center">
              <Trophy size={15} className="text-emerald-400" />
            </div>
            <span className="font-bold text-slate-900">Khelo Tech Careers</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[400px] bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-900/[0.04] p-7 sm:p-8"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
