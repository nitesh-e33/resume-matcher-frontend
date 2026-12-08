"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Zap,
  ShieldCheck,
  TrendingUp,
  FileText,
  Users,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  MessageSquareText,
  Layers,
} from "lucide-react";
import { ScoreRing } from "@/components/ui/ScoreRing";

const sampleMatches = [
  {
    id: "backend",
    label: "Backend Engineer",
    candidate: "arjun_mehta_cv.pdf",
    score: 91,
    strengths: [
      "4+ yrs NestJS, TypeScript & PostgreSQL",
      "Designed high-throughput REST APIs & auth flows",
    ],
    gap: "Add measurable latency/throughput metrics to recent role",
  },
  {
    id: "frontend",
    label: "Frontend Lead",
    candidate: "priya_sharma_resume.pdf",
    score: 84,
    strengths: [
      "Next.js App Router, React 19 & Tailwind CSS",
      "Strong component systems & Framer Motion craft",
    ],
    gap: "Highlight automated E2E testing coverage (Playwright/Cypress)",
  },
  {
    id: "fullstack",
    label: "Full-Stack AI",
    candidate: "rohan_das_profile.pdf",
    score: 68,
    strengths: [
      "Solid React + Node.js full-stack foundation",
      "Hands-on Gemini & LLM prompt integration",
    ],
    gap: "Missing production Docker & CI/CD pipeline details",
  },
];

const features = [
  {
    icon: Zap,
    title: "Instant AI Compatibility Scoring",
    description:
      "Upload any PDF resume and compare it against a job description to receive a transparent 0–100 score with strengths and gaps.",
    accent: "from-indigo-500 to-violet-600",
  },
  {
    icon: TrendingUp,
    title: "Bulk Candidate Ranking",
    description:
      "Recruiters can score dozens of resumes against a single job posting in one click — ranked automatically from best fit down.",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    icon: MessageSquareText,
    title: "Interactive Resume Q&A",
    description:
      "Ask natural-language questions directly against any candidate's resume to verify specific skills, projects, or experience.",
    accent: "from-amber-500 to-orange-600",
  },
  {
    icon: Layers,
    title: "End-to-End Application Pipeline",
    description:
      "Candidates apply with one click and track live status updates from Applied to Shortlisted, Interview, and Hired.",
    accent: "from-sky-500 to-indigo-600",
  },
  {
    icon: Sparkles,
    title: "AI Job Description Drafting",
    description:
      "Generate crisp, structured job descriptions from a title and key skills in seconds — ready to customize and publish.",
    accent: "from-violet-500 to-purple-600",
  },
  {
    icon: ShieldCheck,
    title: "Role-Isolated Workspaces",
    description:
      "Purpose-built experiences for recruiters and candidates with clean permissions and dedicated dashboards.",
    accent: "from-slate-700 to-slate-900",
  },
];

const steps = [
  {
    icon: Users,
    title: "Choose your workspace",
    description:
      "Sign up as a Recruiter to manage roles & rank talent, or as a Candidate to optimize your resume and apply.",
  },
  {
    icon: FileText,
    title: "Upload PDFs or post roles",
    description:
      "Instant PDF text extraction captures every detail cleanly alongside AI-assisted job descriptions.",
  },
  {
    icon: Sparkles,
    title: "Run AI matches & act",
    description:
      "Review score breakdowns, missing keywords, improvement tips, and move top fits through the hiring pipeline.",
  },
];

export default function LandingPage() {
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const activeSample = sampleMatches[activeSampleIndex];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Floating Glass Navbar */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-sm shadow-indigo-600/20">
              <Sparkles size={15} className="text-white" />
            </div>
            <span className="font-bold text-slate-900 tracking-tight">
              Resume Matcher
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 transition-colors"
            >
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors px-3 py-2 rounded-xl hover:bg-slate-100/70"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl transition-colors shadow-sm shadow-indigo-600/20"
            >
              Get Started
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white">
        <div className="absolute inset-0 bg-dot-grid opacity-45 pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 50% -10%, rgba(79,70,229,0.12), transparent)",
          }}
        />

        <div className="relative max-w-6xl mx-auto px-5 sm:px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 text-center lg:text-left"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-3 py-1 rounded-full mb-5">
                <Sparkles size={12} /> AI Talent &amp; Career Intelligence
              </span>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-5">
                Hire with precision.
                <br />
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  Apply with confidence.
                </span>
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8">
                Resume Matcher analyzes resumes against job descriptions in
                seconds — surfacing exact match scores, key strengths, missing
                keywords, and ranked shortlists.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                <Link
                  href="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20"
                >
                  Start Free Workspace <ArrowRight size={16} />
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  Sign in to Account
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  PDF Parsing &amp; Q&amp;A
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  Bulk Candidate Ranking
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  Application Tracking
                </span>
              </div>
            </motion.div>

            {/* Interactive Live Product Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="lg:col-span-6"
            >
              <div className="rounded-2xl bg-white border border-slate-200/90 shadow-2xl shadow-slate-900/[0.08] overflow-hidden">
                {/* Window Chrome */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200/80">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    ai-match-studio
                  </span>
                  <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Live Preview
                  </span>
                </div>

                {/* Role Selector Pills */}
                <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-1.5">
                  {sampleMatches.map((sample, idx) => {
                    const active = idx === activeSampleIndex;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => setActiveSampleIndex(idx)}
                        className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? "text-indigo-700"
                            : "text-slate-500 hover:text-slate-800 hover:bg-slate-100/70"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="hero-preview-tab"
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 30,
                            }}
                            className="absolute inset-0 bg-indigo-50 border border-indigo-200/80 rounded-lg"
                          />
                        )}
                        <span className="relative z-10">{sample.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Animated Match Preview Body */}
                <div className="p-5 sm:p-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSample.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                    >
                      <div className="flex items-center justify-between gap-4 mb-5">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Compatibility Analysis
                          </p>
                          <h3 className="text-base font-bold text-slate-900 mt-0.5">
                            {activeSample.label}
                          </h3>
                          <p className="text-xs font-mono text-slate-500 mt-0.5">
                            {activeSample.candidate}
                          </p>
                        </div>
                        <ScoreRing
                          score={activeSample.score}
                          size={82}
                          strokeWidth={7}
                          showLabel
                        />
                      </div>

                      <div className="space-y-2.5">
                        <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70 space-y-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                            Matched Strengths
                          </p>
                          {activeSample.strengths.map((s) => (
                            <div
                              key={s}
                              className="flex items-start gap-2 text-xs text-slate-700"
                            >
                              <CheckCircle2
                                size={14}
                                className="text-emerald-600 shrink-0 mt-0.5"
                              />
                              <span>{s}</span>
                            </div>
                          ))}
                        </div>

                        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 flex items-start gap-2.5">
                          <AlertCircle
                            size={15}
                            className="text-amber-600 shrink-0 mt-0.5"
                          />
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                              AI Improvement Tip
                            </p>
                            <p className="text-xs text-slate-700 mt-0.5">
                              {activeSample.gap}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="max-w-6xl mx-auto px-5 sm:px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl mb-12"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Capabilities
          </span>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight mt-2 mb-3">
            Built for modern hiring teams &amp; ambitious candidates
          </h2>
          <p className="text-slate-600">
            Every workflow is designed to remove guesswork and surface signal
            immediately.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
              className="group bg-white rounded-2xl border border-slate-200/80 p-6 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-900/[0.04] hover:-translate-y-0.5 transition-all duration-300"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.accent} flex items-center justify-center mb-4 shadow-sm`}
              >
                <feature.icon size={18} className="text-white" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="bg-white border-y border-slate-200/70 py-20"
      >
        <div className="max-w-5xl mx-auto px-5 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="text-center max-w-xl mx-auto mb-14"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Workflow
            </span>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight mt-2 mb-3">
              From PDF to decision in three steps
            </h2>
            <p className="text-slate-600 text-sm">
              Zero complex setup — jump straight into your tailored workspace.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.12 }}
                className="relative bg-slate-50/80 rounded-2xl border border-slate-200/80 p-6 text-center"
              >
                <div className="relative inline-flex mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-xs text-indigo-600">
                    <step.icon size={20} />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shadow-sm">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="relative overflow-hidden bg-slate-950 rounded-3xl px-8 sm:px-14 py-14 text-center text-white shadow-2xl"
        >
          <div
            className="absolute inset-0 pointer-events-none opacity-60"
            style={{
              background:
                "radial-gradient(circle at 30% 20%, rgba(79,70,229,0.45), transparent 55%), radial-gradient(circle at 80% 80%, rgba(124,58,237,0.35), transparent 55%)",
            }}
          />
          <div className="relative z-10 max-w-lg mx-auto">
            <h2 className="text-3xl font-bold tracking-tight mb-3">
              Ready to match smarter?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base mb-8">
              Create your recruiter or candidate workspace in seconds and run
              your first AI resume evaluation today.
            </p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-white text-slate-900 px-6 py-3 rounded-xl text-sm font-semibold hover:bg-slate-100 transition-colors shadow-lg"
            >
              Create Free Account <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
              <Sparkles size={13} className="text-white" />
            </div>
            <span className="font-semibold text-slate-900 text-sm">
              Resume Matcher
            </span>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Resume Matcher. AI Talent &amp; Career
            Intelligence.
          </p>
        </div>
      </footer>
    </div>
  );
}
