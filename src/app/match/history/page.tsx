"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, ArrowRight, Search, Plus } from "lucide-react";
import { getMatches } from "@/lib/api/match";
import { ScoreBadge } from "@/components/ui/ScoreRing";
import { AuthenticityRiskBadge } from "@/components/AuthenticityCard";
import {
  EmptyState,
  SkeletonList,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";
import { Pagination } from "@/components/ui/Pagination";

const PAGE_SIZE = 10;

type ScoreFilter = "all" | "strong" | "moderate" | "low";

export default function MatchHistoryPage() {
  const [search, setSearch] = useState("");
  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>("all");
  const [page, setPage] = useState(1);

  const { data: matches, isLoading } = useQuery({
    queryKey: ["match"],
    queryFn: getMatches,
  });

  const filteredMatches = useMemo(() => {
    if (!matches) return [];
    return matches.filter((m) => {
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        m.jobDescriptionTitle?.toLowerCase().includes(q) ||
        m.resumeFilename?.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (scoreFilter === "strong") return m.score >= 75;
      if (scoreFilter === "moderate") return m.score >= 50 && m.score < 75;
      if (scoreFilter === "low") return m.score < 50;
      return true;
    });
  }, [matches, search, scoreFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMatches.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedMatches = filteredMatches.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Match History
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Review past resume-to-job evaluations and compatibility breakdowns
          </p>
        </div>
        <Link
          href="/match"
          className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
        >
          <Plus size={16} />
          Run New Match
        </Link>
      </div>

      {/* Filters */}
      {matches && matches.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by job or resume..."
              className="w-full border border-slate-200 rounded-xl pl-10 pr-3.5 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-slate-200/80 p-1 rounded-xl">
            {(
              [
                { id: "all", label: "All" },
                { id: "strong", label: "75%+" },
                { id: "moderate", label: "50–74%" },
                { id: "low", label: "<50%" },
              ] as { id: ScoreFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setScoreFilter(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  scoreFilter === tab.id
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-200/70"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {isLoading && <SkeletonList count={4} />}

      {!isLoading && matches?.length === 0 && (
        <EmptyState
          icon={Sparkles}
          title="No matches run yet"
          description="Run your first match to see detailed score reports and improvement insights."
          actionLabel="Run First Match"
          actionHref="/match"
        />
      )}

      {!isLoading && matches && matches.length > 0 && filteredMatches.length === 0 && (
        <EmptyState
          icon={Search}
          title="No matching results"
          description="Try clearing your search or selecting a different score filter."
        />
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid gap-3.5"
      >
        {paginatedMatches.map((match) => (
          <motion.div key={match.id} variants={fadeUpItem}>
            <Link
              href={`/match/history/${match.id}`}
              className="group flex items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-indigo-200 hover:shadow-md hover:shadow-slate-900/[0.04] hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <Sparkles size={17} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate group-hover:text-indigo-700 transition-colors">
                    {match.jobDescriptionTitle ?? "Job Description"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 truncate font-mono">
                    {match.resumeFilename ?? "Resume"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
                {match.authenticity && (
                  <AuthenticityRiskBadge
                    riskLevel={match.authenticity.riskLevel}
                  />
                )}
                <ScoreBadge score={match.score} />
                <ArrowRight
                  size={16}
                  className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all"
                />
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={filteredMatches.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  );
}
