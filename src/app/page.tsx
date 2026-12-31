"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Sparkles,
  ArrowRight,
  Search,
  MapPin,
  Clock,
  IndianRupee,
  Briefcase,
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
  Trophy,
  ShieldCheck,
  Zap,
  Rocket,
  Cpu,
  Users,
  Target,
  Activity,
  Award,
  Layers,
} from "lucide-react";
import { getPublicJobs, previewPublicMatch } from "@/lib/api/public";
import type { JobDescription, PublicMatchPreview } from "@/types";
import { ScoreBadge, ScoreRing } from "@/components/ui/ScoreRing";
import { ModalShell } from "@/components/ui/ModalShell";
import { Pagination } from "@/components/ui/Pagination";

const MAX_FILE_BYTES = 4.5 * 1024 * 1024;
const PAGE_SIZE = 9;

export default function KheloTechCareersPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [workMode, setWorkMode] = useState("all");
  const [page, setPage] = useState(1);

  // Guest temporary resume (in-memory browser state ONLY — never saved to DB/disk)
  const [guestFile, setGuestFile] = useState<File | null>(null);
  const [matchCache, setMatchCache] = useState<
    Record<string, PublicMatchPreview>
  >({});
  const [matchingJdId, setMatchingJdId] = useState<string | null>(null);
  const [pendingMatchJd, setPendingMatchJd] = useState<JobDescription | null>(
    null,
  );
  const [activeMatchResult, setActiveMatchResult] =
    useState<PublicMatchPreview | null>(null);
  const [viewingJob, setViewingJob] = useState<JobDescription | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["public-jobs", page, search, workMode],
    queryFn: () =>
      getPublicJobs({
        page,
        limit: PAGE_SIZE,
        search,
        workMode,
      }),
  });

  const jobs = data?.items ?? [];
  const totalJobs = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleWorkModeChange = (mode: string) => {
    setPage(1);
    setWorkMode(mode);
  };

  const runQuickMatch = async (file: File, jd: JobDescription) => {
    setMatchingJdId(jd.id);
    try {
      const result = await previewPublicMatch(file, jd.id);
      setMatchCache((prev) => ({ ...prev, [jd.id]: result }));
      setActiveMatchResult(result);
    } catch {
      toast.error(
        "Could not match this PDF. Make sure it's a valid, unlocked PDF under 4.5 MB.",
      );
    } finally {
      setMatchingJdId(null);
    }
  };

  const handleGuestFilePicked = (file: File | undefined) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Please select a PDF resume");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("PDF must be 4.5 MB or smaller");
      return;
    }
    setGuestFile(file);
    setMatchCache({});
    toast.success(`"${file.name}" ready for instant matching across all roles`);
    if (pendingMatchJd) {
      const targetJd = pendingMatchJd;
      setPendingMatchJd(null);
      void runQuickMatch(file, targetJd);
    }
  };

  const handleClearGuestFile = () => {
    setGuestFile(null);
    setMatchCache({});
    setPendingMatchJd(null);
  };

  const handleQuickMatchClick = (jd: JobDescription) => {
    if (matchCache[jd.id]) {
      setActiveMatchResult(matchCache[jd.id]);
      return;
    }
    if (!guestFile) {
      setPendingMatchJd(jd);
      fileInputRef.current?.click();
      return;
    }
    void runQuickMatch(guestFile, jd);
  };

  const matchedCount = Object.keys(matchCache).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hidden shared PDF file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          handleGuestFilePicked(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-950 via-blue-900 to-indigo-700 flex items-center justify-center shadow-sm shadow-indigo-900/20">
              <Trophy size={16} className="text-emerald-400" />
            </div>
            <div className="leading-tight">
              <span className="font-bold text-slate-900 tracking-tight block text-[15px]">
                Khelo Tech
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                Careers Portal
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#open-roles"
              className="hover:text-slate-900 transition-colors"
            >
              Open Roles
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 transition-colors"
            >
              How It Works
            </a>
            <a
              href="#why-khelo-tech"
              className="hover:text-slate-900 transition-colors"
            >
              Why Khelo Tech
            </a>
            <a
              href="https://khelo.tech/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors"
            >
              khelo.tech
              <ExternalLink size={12} />
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors px-3 py-2 rounded-xl hover:bg-slate-100/80"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded-xl transition-colors shadow-xs"
            >
              Join Talent Pool
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Khelo Tech Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white border-b border-slate-800">
        <div
          className="absolute inset-0 pointer-events-none opacity-65"
          style={{
            background:
              "radial-gradient(ellipse 65% 60% at 15% 10%, rgba(37,99,235,0.35), transparent 60%), radial-gradient(ellipse 55% 50% at 85% 90%, rgba(16,185,129,0.22), transparent 60%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        <div className="relative max-w-6xl mx-auto px-5 sm:px-6 py-16 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-3 py-1 rounded-full mb-5">
              <Sparkles size={12} /> Careers at Khelo Tech &amp; Strategy
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] mb-4">
              Build the digital backbone of{" "}
              <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent">
                Indian sports.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mb-8">
              From National Games to Khelo India, our platforms power massive
              multi-sport operations in real time. Explore open roles below and
              check your AI resume match instantly — no account required.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#open-roles"
                className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-3 rounded-xl text-sm font-bold transition-colors shadow-lg shadow-emerald-500/20"
              >
                Explore Open Roles ({totalJobs})
                <ArrowRight size={15} />
              </a>
              <button
                type="button"
                onClick={() => {
                  setPendingMatchJd(null);
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white px-5 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
              >
                <UploadCloud size={16} />
                {guestFile ? "Change Resume PDF" : "Try Instant Resume Match"}
              </button>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Zap size={13} className="text-emerald-400" />
                Instant % Fit Before Login
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-sky-400" />
                Guest PDFs Never Saved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Trophy size={13} className="text-indigo-300" />
                Powering National-Scale Sports Tech
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Platform Highlights Strip */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Activity,
              title: "National-Scale Ops",
              desc: "Platforms running real-time multi-sport events across India",
              color: "bg-indigo-50 text-indigo-600",
            },
            {
              icon: Sparkles,
              title: "Instant AI Match",
              desc: "Check your % role fit, strengths, and gaps in seconds",
              color: "bg-emerald-50 text-emerald-600",
            },
            {
              icon: ShieldCheck,
              title: "Privacy First",
              desc: "Guest PDF previews stay in memory and are never saved",
              color: "bg-sky-50 text-sky-600",
            },
            {
              icon: Target,
              title: "Clear Pipeline",
              desc: "Track every stage from Applied to Interview and Offer",
              color: "bg-violet-50 text-violet-600",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}
                >
                  <Icon size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 leading-tight">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Open Roles Section */}
      <section
        id="open-roles"
        className="max-w-6xl mx-auto px-5 sm:px-6 py-12 sm:py-16 space-y-6"
      >
        {/* Guest Quick Match Resume Banner */}
        <div
          className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
            guestFile
              ? "bg-emerald-50/70 border-emerald-200"
              : "bg-white border-indigo-200/80 shadow-xs"
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  guestFile
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-indigo-50 text-indigo-600"
                }`}
              >
                {guestFile ? (
                  <FileText size={18} />
                ) : (
                  <UploadCloud size={18} />
                )}
              </div>
              <div className="min-w-0">
                {guestFile ? (
                  <>
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      Quick Match Ready: {guestFile.name}
                    </p>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      Click <strong>Quick Match</strong> on any role card below
                      to check your % fit instantly (temporary — never stored).
                      {matchedCount > 0 &&
                        ` ${matchedCount} role${matchedCount > 1 ? "s" : ""} matched so far!`}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-slate-900">
                      Check your match score before signing up
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Upload a PDF resume once (max 4.5 MB, kept in memory only)
                      and test your fit across multiple Khelo Tech roles.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setPendingMatchJd(null);
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <UploadCloud size={14} />
                {guestFile ? "Swap PDF" : "Upload Resume PDF"}
              </button>
              {guestFile && (
                <button
                  type="button"
                  onClick={handleClearGuestFile}
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Remove temporary resume"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Section Header + Search + Filters */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Open Positions
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {totalJobs > 0
                ? `${totalJobs} open role${totalJobs > 1 ? "s" : ""} at Khelo Tech`
                : "Browse current opportunities at Khelo Tech"}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex-1 sm:w-72"
            >
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (!e.target.value) {
                    setPage(1);
                    setSearch("");
                  }
                }}
                placeholder="Search title, skill, or location..."
                className="w-full border border-slate-200 rounded-xl pl-10 pr-8 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            <div className="flex items-center bg-white border border-slate-200/80 p-1 rounded-xl">
              {["all", "remote", "hybrid", "onsite"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleWorkModeChange(mode)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    workMode === mode
                      ? "bg-slate-900 text-white"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-64 rounded-2xl bg-white border border-slate-200/80 p-5 animate-pulse space-y-3"
              >
                <div className="h-5 w-2/3 bg-slate-200 rounded" />
                <div className="h-3 w-1/3 bg-slate-100 rounded" />
                <div className="h-16 bg-slate-100 rounded-xl mt-4" />
                <div className="h-9 bg-slate-100 rounded-xl mt-4" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="rounded-2xl bg-white border border-rose-200 p-8 text-center">
            <p className="text-sm font-medium text-rose-600">
              Could not load open roles right now. Please refresh in a moment.
            </p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && jobs.length === 0 && (
          <div className="rounded-2xl bg-white border border-slate-200/80 p-12 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
              <Briefcase size={20} />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {search || workMode !== "all"
                ? "No roles match your filters"
                : "No open roles right now"}
            </h3>
            <p className="text-sm text-slate-500">
              {search || workMode !== "all"
                ? "Try clearing your search or selecting a different work mode."
                : "Create a candidate account to stay ready when new positions open at Khelo Tech."}
            </p>
          </div>
        )}

        {/* JD Cards Grid */}
        {!isLoading && !isError && jobs.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {jobs.map((jd, idx) => {
                const cachedMatch = matchCache[jd.id];
                const isMatchingThis = matchingJdId === jd.id;

                return (
                  <motion.div
                    key={jd.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                    className="group bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between shadow-xs hover:border-indigo-300 hover:shadow-lg hover:shadow-slate-900/[0.05] hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-0.5 rounded-full">
                          {jd.companyName ?? "Khelo Tech"}
                        </span>
                        {cachedMatch && (
                          <ScoreBadge
                            score={cachedMatch.score}
                            suffix="% Fit"
                            size="sm"
                          />
                        )}
                      </div>

                      <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-indigo-700 transition-colors">
                        {jd.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        {jd.location && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                            <MapPin size={10} className="text-slate-400" />
                            {jd.location}
                          </span>
                        )}
                        {jd.workMode && (
                          <span className="text-[11px] font-medium capitalize text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
                            {jd.workMode}
                          </span>
                        )}
                        {jd.employmentType && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium capitalize text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                            <Clock size={10} className="text-slate-400" />
                            {jd.employmentType}
                          </span>
                        )}
                        {jd.experienceLevel && (
                          <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                            {jd.experienceLevel}
                          </span>
                        )}
                        {jd.salaryRange && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <IndianRupee size={10} />
                            {jd.salaryRange}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 mt-3 line-clamp-3 leading-relaxed">
                        {jd.rawText}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickMatchClick(jd)}
                          disabled={isMatchingThis}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100/80 disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          {isMatchingThis ? (
                            <>
                              <Loader2 size={13} className="animate-spin" />
                              Matching...
                            </>
                          ) : cachedMatch ? (
                            <>
                              <Sparkles size={13} />
                              View {cachedMatch.score}% Fit
                            </>
                          ) : (
                            <>
                              <Sparkles size={13} />
                              Quick Match
                            </>
                          )}
                        </button>

                        <Link
                          href={`/login?redirect=/job-descriptions/${jd.id}`}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                        >
                          Apply Now
                          <ArrowRight size={13} />
                        </Link>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => setViewingJob(jd)}
                          className="text-xs font-medium text-slate-500 hover:text-indigo-600 py-1 transition-colors cursor-pointer"
                        >
                          Quick preview
                        </button>
                        <Link
                          href={`/jobs/${jd.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 py-1"
                        >
                          Shareable page
                          <ExternalLink size={11} />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <Pagination
              page={page}
              totalPages={totalPages}
              totalItems={totalJobs}
              pageSize={PAGE_SIZE}
              onPageChange={(next) => {
                setPage(next);
                document
                  .getElementById("open-roles")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </>
        )}
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="bg-white border-t border-b border-slate-200/80 py-14 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Simple Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
              From resume preview to offer in three clear steps
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">
              Skip the guesswork. Test your fit before creating an account, then
              apply directly to the Khelo Tech hiring team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                icon: Search,
                title: "Explore Open Roles",
                desc: "Filter live openings across engineering, operations, product, and event tech by keyword or work mode.",
                accent: "from-sky-500 to-indigo-600",
              },
              {
                step: "02",
                icon: Sparkles,
                title: "Instant AI Fit Check",
                desc: "Upload your PDF resume once (in memory only) and see your match score, key strengths, and missing skills on any role.",
                accent: "from-indigo-600 to-violet-600",
              },
              {
                step: "03",
                icon: Award,
                title: "Apply & Track Progress",
                desc: "Create a free candidate account, submit your application in one click, and track updates as recruiters review your profile.",
                accent: "from-emerald-500 to-teal-600",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl bg-slate-50/80 border border-slate-200/80 p-6 hover:border-indigo-200 hover:bg-white transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.accent} text-white flex items-center justify-center shadow-sm`}
                    >
                      <Icon size={18} />
                    </div>
                    <span className="text-xs font-extrabold tracking-widest text-slate-300 tabular-nums">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Khelo Tech Section */}
      <section
        id="why-khelo-tech"
        className="max-w-6xl mx-auto px-5 sm:px-6 py-14 sm:py-16"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Life at Khelo Tech
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
              Why build your career with us
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">
              We combine engineering precision with on-ground sports execution
              to deliver software that thousands of athletes, officials, and
              fans rely on every day.
            </p>
          </div>
          <a
            href="https://khelo.tech/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 shrink-0"
          >
            Learn more about Khelo Tech
            <ExternalLink size={14} />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Trophy,
              title: "High-Visibility Impact",
              desc: "Ship systems that power marquee multi-sport events, live scoring, athlete workflows, and tournament logistics.",
              badge: "bg-amber-50 text-amber-600 border-amber-200/70",
            },
            {
              icon: Rocket,
              title: "Real Ownership",
              desc: "Work directly with product and ops teams in a fast-moving environment where great ideas move from spec to launch quickly.",
              badge: "bg-indigo-50 text-indigo-600 border-indigo-200/70",
            },
            {
              icon: Cpu,
              title: "Modern Tech & AI",
              desc: "Solve challenging reliability, real-time data, and automation problems using modern web, cloud, and AI tooling.",
              badge: "bg-sky-50 text-sky-600 border-sky-200/70",
            },
            {
              icon: Users,
              title: "Skill-First Hiring",
              desc: "Every application is reviewed fairly with structured AI-assisted matching and direct human evaluation.",
              badge: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-200 hover:shadow-md transition-all duration-200"
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${card.badge}`}
                >
                  <Icon size={18} />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Talent Domains Banner */}
        <div className="mt-10 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-8 sm:p-10 relative overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none opacity-55"
            style={{
              background:
                "radial-gradient(ellipse 55% 65% at 85% 20%, rgba(16,185,129,0.28), transparent 60%), radial-gradient(ellipse 50% 60% at 15% 85%, rgba(59,130,246,0.25), transparent 60%)",
            }}
          />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-2">
                <Layers size={13} /> Join the Khelo Tech Talent Pool
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Don&apos;t see your exact role today?
              </h3>
              <p className="text-sm sm:text-base text-slate-300 mt-2 leading-relaxed">
                Create your candidate profile, keep your resume ready, and check
                instant fit scores the moment new engineering, design, or
                operations positions go live.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-3 rounded-xl text-sm font-bold transition-colors shadow-lg shadow-emerald-500/20"
              >
                Create Free Profile
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white px-5 py-3 rounded-xl text-sm font-semibold transition-colors"
              >
                Candidate Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-950 to-indigo-700 flex items-center justify-center">
                <Trophy size={14} className="text-emerald-400" />
              </div>
              <div>
                <span className="font-bold text-slate-900 text-sm block leading-tight">
                  Khelo Tech Careers
                </span>
                <span className="text-[11px] text-slate-500">
                  Khelo Tech &amp; Strategy Pvt. Ltd.
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500 max-w-sm">
              Powering real-time digital operations for Indian sports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
            <a href="#open-roles" className="hover:text-indigo-600">
              Open Roles
            </a>
            <a href="#how-it-works" className="hover:text-indigo-600">
              How It Works
            </a>
            <a href="#why-khelo-tech" className="hover:text-indigo-600">
              Why Khelo Tech
            </a>
            <Link href="/login" className="hover:text-indigo-600">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-indigo-600">
              Join Talent Pool
            </Link>
            <a
              href="https://khelo.tech/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:underline inline-flex items-center gap-1"
            >
              khelo.tech
              <ExternalLink size={11} />
            </a>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-5 sm:px-6 mt-6 pt-5 border-t border-slate-100 text-xs text-slate-400">
          © {new Date().getFullYear()} Khelo Tech &amp; Strategy Pvt. Ltd. All
          rights reserved.
        </div>
      </footer>

      {/* Public JD Detail Preview Modal */}
      <ModalShell
        isOpen={!!viewingJob}
        onClose={() => setViewingJob(null)}
        maxWidth="max-w-2xl"
      >
        {viewingJob && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-semibold text-indigo-600">
                  {viewingJob.companyName ?? "Khelo Tech & Strategy Pvt. Ltd."}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                  {viewingJob.title}
                </h3>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {viewingJob.location && (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      <MapPin size={11} /> {viewingJob.location}
                    </span>
                  )}
                  {viewingJob.workMode && (
                    <span className="text-xs capitalize text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full">
                      {viewingJob.workMode}
                    </span>
                  )}
                  {viewingJob.employmentType && (
                    <span className="text-xs capitalize text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      {viewingJob.employmentType}
                    </span>
                  )}
                  {viewingJob.experienceLevel && (
                    <span className="text-xs text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      {viewingJob.experienceLevel}
                    </span>
                  )}
                  {viewingJob.salaryRange && (
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      <IndianRupee size={11} /> {viewingJob.salaryRange}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingJob(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto text-sm text-slate-700 leading-relaxed whitespace-pre-wrap pr-1">
              {viewingJob.rawText}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  const target = viewingJob;
                  setViewingJob(null);
                  handleQuickMatchClick(target);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                <Sparkles size={15} />
                Quick Match Resume
              </button>
              <Link
                href={`/login?redirect=/job-descriptions/${viewingJob.id}`}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800"
              >
                Sign in to Apply
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}
      </ModalShell>

      {/* Quick Match Result Modal */}
      <ModalShell
        isOpen={!!activeMatchResult}
        onClose={() => setActiveMatchResult(null)}
        maxWidth="max-w-2xl"
      >
        {activeMatchResult && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  Instant Guest Preview (Not Saved)
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                  {activeMatchResult.jobDescriptionTitle}
                </h3>
                {guestFile && (
                  <p className="text-xs font-mono text-slate-500 mt-1 truncate">
                    vs {guestFile.name}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <ScoreRing
                  score={activeMatchResult.score}
                  size={80}
                  strokeWidth={7}
                  showLabel
                />
                <button
                  type="button"
                  onClick={() => setActiveMatchResult(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer self-start"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                AI Summary
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {activeMatchResult.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[38vh] overflow-y-auto">
              <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2.5 flex items-center gap-1.5">
                  <CheckCircle2 size={14} /> Strengths
                </h4>
                <ul className="space-y-2">
                  {activeMatchResult.strengths.map((s, i) => (
                    <li
                      key={i}
                      className="text-xs sm:text-sm text-slate-700 flex items-start gap-2"
                    >
                      <CheckCircle2
                        size={14}
                        className="text-emerald-600 shrink-0 mt-0.5"
                      />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-rose-50/60 border border-rose-200/70 p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-700 mb-2.5 flex items-center gap-1.5">
                  <XCircle size={14} /> Gaps
                </h4>
                <ul className="space-y-2">
                  {activeMatchResult.gaps.map((g, i) => (
                    <li
                      key={i}
                      className="text-xs sm:text-sm text-slate-700 flex items-start gap-2"
                    >
                      <XCircle
                        size={14}
                        className="text-rose-500 shrink-0 mt-0.5"
                      />
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                Try matching the same resume against other open roles too!
              </p>
              <div className="flex items-center gap-2">
                <Link
                  href={`/login?redirect=/job-descriptions/${activeMatchResult.jobDescriptionId}`}
                  className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  Sign in
                </Link>
                <Link
                  href={`/register?redirect=/job-descriptions/${activeMatchResult.jobDescriptionId}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  Create Account &amp; Apply
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </ModalShell>
    </div>
  );
}
