"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  Users,
  Sparkles,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { getDashboardStats } from "@/lib/api/dashboard";

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
  });

  const scoreColor = (score: number) => {
    if (score >= 75) return "text-green-600 bg-green-50";
    if (score >= 50) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  const statCards = [
    {
      label: "Job Descriptions",
      value: stats?.totalJobDescriptions ?? 0,
      href: "/job-descriptions",
      gradient: "from-blue-500 to-blue-600",
      icon: FileText,
    },
    {
      label: "Resumes",
      value: stats?.totalResumes ?? 0,
      href: "/resumes",
      gradient: "from-purple-500 to-purple-600",
      icon: Users,
    },
    {
      label: "Matches Run",
      value: stats?.totalMatches ?? 0,
      href: "/match/history",
      gradient: "from-emerald-500 to-emerald-600",
      icon: Sparkles,
    },
    {
      label: "Avg. Match Score",
      value: `${stats?.averageScore ?? 0}%`,
      href: "/match/history",
      gradient: "from-amber-500 to-amber-600",
      icon: TrendingUp,
    },
  ];

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-6xl mx-auto"
    >
      {/* Stats Grid */}
      <motion.div
        variants={container}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
      >
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.label} variants={item}>
              <Link
                href={card.href}
                className="group block bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
              >
                <div
                  className={`absolute -top-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br ${card.gradient} opacity-[0.08] group-hover:opacity-[0.14] transition-opacity`}
                />
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center mb-4 shadow-sm`}
                >
                  <Icon size={18} className="text-white" />
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {isLoading ? (
                    <span className="inline-block w-12 h-7 bg-gray-100 rounded animate-pulse" />
                  ) : (
                    card.value
                  )}
                </p>
                <p className="text-sm text-gray-500 mt-1">{card.label}</p>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        variants={container}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
      >
        <motion.div variants={item}>
          <Link
            href="/job-descriptions/new"
            className="group block bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-2xl p-5 hover:shadow-lg hover:shadow-blue-600/25 transition-all duration-300 relative overflow-hidden"
          >
            <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-white/10" />
            <p className="font-medium relative z-10">+ New Job Description</p>
            <p className="text-sm text-blue-100 mt-1 relative z-10">
              Add a job to match resumes against
            </p>
            <ArrowRight
              size={16}
              className="absolute bottom-5 right-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all"
            />
          </Link>
        </motion.div>

        <motion.div variants={item}>
          <Link
            href="/resumes/new"
            className="group block bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          >
            <p className="font-medium text-gray-900">+ Upload Resume</p>
            <p className="text-sm text-gray-500 mt-1">Add a candidate resume</p>
          </Link>
        </motion.div>

        <motion.div variants={item}>
          <Link
            href="/match"
            className="group block bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          >
            <p className="font-medium text-gray-900">Run a Match</p>
            <p className="text-sm text-gray-500 mt-1">
              Get an AI-powered match score
            </p>
          </Link>
        </motion.div>
      </motion.div>

      {/* Recent Matches */}
      <motion.div
        variants={item}
        className="bg-white rounded-2xl border border-gray-200"
      >
        <div className="flex items-center justify-between p-6 pb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Matches
          </h2>
          <Link
            href="/match/history"
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {isLoading && (
          <div className="p-6 pt-0 space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 bg-gray-100 rounded-lg animate-pulse"
              />
            ))}
          </div>
        )}

        {!isLoading && stats?.recentMatches.length === 0 && (
          <p className="text-gray-500 text-sm px-6 pb-6">No matches run yet.</p>
        )}

        <ul className="divide-y divide-gray-100">
          {stats?.recentMatches.map((match, index) => (
            <motion.li
              key={match.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * index }}
            >
              <Link
                href={`/match/history/${match.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {match.jobDescriptionTitle}
                  </p>
                  <p className="text-sm text-gray-500 truncate">
                    vs {match.resumeFilename}
                  </p>
                </div>
                <span
                  className={`text-sm font-bold px-3 py-1 rounded-lg shrink-0 ${scoreColor(
                    match.score,
                  )}`}
                >
                  {match.score}%
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  );
}
