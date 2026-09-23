"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, ArrowRight } from "lucide-react";
import { getMatches } from "@/lib/api/match";

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

export default function MatchHistoryPage() {
  const { data: matches, isLoading } = useQuery({
    queryKey: ["match"],
    queryFn: getMatches,
  });

  const scoreColor = (score: number) => {
    if (score >= 75) return "text-green-600 bg-green-50";
    if (score >= 50) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Match History
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            All resume-to-job matches run so far
          </p>
        </div>
        <Link
          href="/match"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20"
        >
          + Run New Match
        </Link>
      </div>

      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-gray-100 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading && matches?.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <Sparkles size={20} className="text-gray-400" />
          </div>
          <p className="text-gray-500">No matches run yet.</p>
          <Link
            href="/match"
            className="text-blue-600 text-sm font-medium mt-2 inline-block hover:underline"
          >
            Run your first match →
          </Link>
        </div>
      )}

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4"
      >
        {matches?.map((match) => (
          <motion.div key={match.id} variants={item}>
            <Link
              href={`/match/history/${match.id}`}
              className="group block bg-white rounded-2xl border border-gray-200 p-5 hover:border-emerald-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity" />

              <div className="flex items-center gap-4 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shrink-0 shadow-sm">
                  <Sparkles size={16} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">
                    {match.jobDescriptionTitle ?? "Job Description"}
                  </h3>
                  <p className="text-sm text-gray-500 mt-0.5 truncate">
                    vs {match.resumeFilename ?? "Resume"}
                  </p>
                </div>
                <span
                  className={`text-lg font-bold px-3 py-1 rounded-lg shrink-0 ${scoreColor(
                    match.score,
                  )}`}
                >
                  {match.score}%
                </span>
                <ArrowRight
                  size={16}
                  className="text-gray-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all shrink-0"
                />
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
