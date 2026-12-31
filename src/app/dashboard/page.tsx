"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  Briefcase,
  FileText,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Plus,
  Upload,
  Users,
} from "lucide-react";
import { getDashboardStats } from "@/lib/api/dashboard";
import { useAuth } from "@/lib/auth-context";
import { ScoreBadge, ScoreRing } from "@/components/ui/ScoreRing";
import {
  AnimatedCounter,
  EmptyState,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";

export default function DashboardPage() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";

  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
  });

  const statCards = [
    {
      label: isRecruiter ? "Posted Jobs" : "Available Jobs",
      value: stats?.totalJobDescriptions ?? 0,
      suffix: "",
      href: "/job-descriptions",
      iconBg: "bg-indigo-50 text-indigo-600 border-indigo-100",
      icon: Briefcase,
    },
    {
      label: isRecruiter ? "Total Applications" : "My Resumes",
      value: isRecruiter
        ? (stats?.totalApplications ?? 0)
        : (stats?.totalResumes ?? 0),
      suffix: "",
      href: isRecruiter ? "/job-descriptions" : "/resumes",
      iconBg: "bg-violet-50 text-violet-600 border-violet-100",
      icon: isRecruiter ? Users : FileText,
    },
    {
      label: "Matches Run",
      value: stats?.totalMatches ?? 0,
      suffix: "",
      href: "/match/history",
      iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
      icon: Sparkles,
    },
    {
      label: "Avg. Match Score",
      value: stats?.averageScore ?? 0,
      suffix: "%",
      href: "/match/history",
      iconBg: "bg-amber-50 text-amber-600 border-amber-100",
      icon: TrendingUp,
    },
  ];

  const quickActions = isRecruiter
    ? [
        {
          title: "Post Job Description",
          subtitle: "Write or generate a role with AI",
          href: "/job-descriptions/new",
          icon: Plus,
          primary: true,
        },
        {
          title: "Browse Resumes",
          subtitle: "Review candidate PDFs & ask AI",
          href: "/resumes",
          icon: Users,
          primary: false,
        },
        {
          title: "Run Bulk Match",
          subtitle: "Rank candidates for a role",
          href: "/match",
          icon: Sparkles,
          primary: false,
        },
      ]
    : [
        {
          title: "Run AI Match",
          subtitle: "Score your resume against a job",
          href: "/match",
          icon: Sparkles,
          primary: true,
        },
        {
          title: "Upload Resume",
          subtitle: "Add a new PDF to your library",
          href: "/resumes/new",
          icon: Upload,
          primary: false,
        },
        {
          title: "Browse Open Jobs",
          subtitle: "Discover roles & apply directly",
          href: "/job-descriptions",
          icon: Briefcase,
          primary: false,
        },
      ];

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="max-w-6xl mx-auto space-y-6"
    >
      {/* Header */}
      <motion.div
        variants={fadeUpItem}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-2"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isRecruiter
              ? "Monitor active roles, candidate resumes, and AI match performance."
              : "Track your resumes, match scores, and job applications in one place."}
          </p>
        </div>
      </motion.div>

      {/* KPI Bento Cards */}
      <motion.div
        variants={staggerContainer}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.label} variants={fadeUpItem}>
              <Link
                href={card.href}
                className="group block bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-indigo-200 hover:shadow-md hover:shadow-slate-900/[0.04] hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${card.iconBg}`}
                  >
                    <Icon size={18} />
                  </div>
                  <ArrowRight
                    size={15}
                    className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all"
                  />
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {isLoading ? (
                    <span className="inline-block w-14 h-8 bg-slate-100 rounded-lg animate-pulse" />
                  ) : (
                    <AnimatedCounter value={card.value} suffix={card.suffix} />
                  )}
                </p>
                <p className="text-xs font-medium text-slate-500 mt-1">
                  {card.label}
                </p>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        variants={staggerContainer}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <motion.div key={action.title} variants={fadeUpItem}>
              <Link
                href={action.href}
                className={`group flex items-center justify-between gap-4 rounded-2xl p-5 transition-all duration-200 ${
                  action.primary
                    ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20 hover:shadow-lg hover:shadow-indigo-600/25 hover:-translate-y-0.5"
                    : "bg-white border border-slate-200/80 text-slate-900 hover:border-indigo-200 hover:shadow-md hover:shadow-slate-900/[0.04] hover:-translate-y-0.5"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      action.primary
                        ? "bg-white/15 text-white"
                        : "bg-slate-100 text-slate-700 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors"
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {action.title}
                    </p>
                    <p
                      className={`text-xs truncate mt-0.5 ${
                        action.primary ? "text-indigo-100" : "text-slate-500"
                      }`}
                    >
                      {action.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className={`shrink-0 transition-transform group-hover:translate-x-1 ${
                    action.primary ? "text-white/80" : "text-slate-300 group-hover:text-indigo-500"
                  }`}
                />
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Recruiter Hiring Funnel & Role Performance */}
      {isRecruiter && stats?.funnel && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Funnel Breakdown */}
          <motion.div
            variants={fadeUpItem}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4"
          >
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Hiring Funnel
              </h2>
              <p className="text-xs text-slate-400">
                Stage distribution across {stats.funnel.totalApplications}{" "}
                application{stats.funnel.totalApplications === 1 ? "" : "s"}
              </p>
            </div>

            <div className="space-y-3">
              {(
                [
                  {
                    label: "Applied",
                    count: stats.funnel.applied,
                    bar: "bg-indigo-500",
                    text: "text-indigo-700",
                  },
                  {
                    label: "Shortlisted",
                    count: stats.funnel.shortlisted,
                    bar: "bg-violet-500",
                    text: "text-violet-700",
                  },
                  {
                    label: "Interview",
                    count: stats.funnel.interview,
                    bar: "bg-amber-500",
                    text: "text-amber-700",
                  },
                  {
                    label: "Hired",
                    count: stats.funnel.hired,
                    bar: "bg-emerald-500",
                    text: "text-emerald-700",
                  },
                  {
                    label: "Rejected",
                    count: stats.funnel.rejected,
                    bar: "bg-rose-400",
                    text: "text-rose-600",
                  },
                ] as const
              ).map((stage) => {
                const pct =
                  stats.funnel && stats.funnel.totalApplications > 0
                    ? Math.round(
                        (stage.count / stats.funnel.totalApplications) * 100,
                      )
                    : 0;
                return (
                  <div key={stage.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        {stage.label}
                      </span>
                      <span className={`font-bold tabular-nums ${stage.text}`}>
                        {stage.count}{" "}
                        <span className="text-slate-400 font-normal">
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${stage.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Per-Job Pipeline Table */}
          <motion.div
            variants={fadeUpItem}
            className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Role Pipeline Overview
                </h2>
                <p className="text-xs text-slate-400">
                  Applicants &amp; average fit per job description
                </p>
              </div>
              <Link
                href="/job-descriptions"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                All jobs <ArrowRight size={13} />
              </Link>
            </div>

            {stats.perJobStats && stats.perJobStats.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                      <th className="px-5 py-2.5">Role</th>
                      <th className="px-3 py-2.5 text-center">Applied</th>
                      <th className="px-3 py-2.5 text-center">Interview</th>
                      <th className="px-3 py-2.5 text-center">Hired</th>
                      <th className="px-4 py-2.5 text-right">Avg Fit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.perJobStats.map((job) => (
                      <tr
                        key={job.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-5 py-3">
                          <Link
                            href={`/job-descriptions/${job.id}/applicants`}
                            className="font-semibold text-slate-900 hover:text-indigo-600 truncate block max-w-[200px]"
                          >
                            {job.title}
                          </Link>
                        </td>
                        <td className="px-3 py-3 text-center font-bold text-slate-700 tabular-nums">
                          {job.applicantCount}
                        </td>
                        <td className="px-3 py-3 text-center font-semibold text-amber-700 tabular-nums">
                          {job.interviewCount}
                        </td>
                        <td className="px-3 py-3 text-center font-semibold text-emerald-700 tabular-nums">
                          {job.hiredCount}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {job.averageMatchScore !== null ? (
                            <ScoreBadge
                              score={job.averageMatchScore}
                              size="sm"
                            />
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">
                Post your first job description to start tracking pipeline
                analytics.
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Bottom Bento Row: Recent Matches + Match Quality Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Matches */}
        <motion.div
          variants={fadeUpItem}
          className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 overflow-hidden"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Matches
              </h2>
              <p className="text-xs text-slate-400">
                Latest AI compatibility evaluations
              </p>
            </div>
            <Link
              href="/match/history"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
            >
              View all <ArrowRight size={13} />
            </Link>
          </div>

          {isLoading && (
            <div className="p-5 space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-14 bg-slate-100 rounded-xl animate-pulse"
                />
              ))}
            </div>
          )}

          {!isLoading && stats?.recentMatches.length === 0 && (
            <div className="p-6">
              <EmptyState
                icon={Sparkles}
                title="No matches run yet"
                description="Run your first AI match to see compatibility scores and insights here."
                actionLabel="Run First Match"
                actionHref="/match"
              />
            </div>
          )}

          <ul className="divide-y divide-slate-100">
            {stats?.recentMatches.map((match, index) => (
              <motion.li
                key={match.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * index }}
              >
                <Link
                  href={`/match/history/${match.id}`}
                  className="group flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-slate-50/90 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 flex items-center justify-center shrink-0 transition-colors">
                      <Sparkles size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-indigo-700 transition-colors">
                        {match.jobDescriptionTitle}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {match.resumeFilename}
                        {match.createdAt && (
                          <span className="text-slate-400">
                            {" · "}
                            {new Date(match.createdAt).toLocaleDateString(
                              "en-IN",
                              { day: "numeric", month: "short" },
                            )}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <ScoreBadge score={match.score} size="sm" />
                    <ArrowRight
                      size={14}
                      className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all"
                    />
                  </div>
                </Link>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {/* Match Health Gauge Card */}
        <motion.div
          variants={fadeUpItem}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Match Quality
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Average score across {stats?.totalMatches ?? 0} evaluations
            </p>
          </div>

          <div className="my-6 flex flex-col items-center justify-center py-2">
            {isLoading ? (
              <div className="w-28 h-28 rounded-full bg-slate-100 animate-pulse" />
            ) : (
              <ScoreRing
                score={stats?.averageScore ?? 0}
                size={124}
                strokeWidth={10}
                showLabel
              />
            )}
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 text-xs text-slate-600 leading-relaxed">
            Scores of <span className="font-semibold text-emerald-700">75%+</span>{" "}
            indicate strong role alignment. Use{" "}
            <Link
              href="/match"
              className="font-semibold text-indigo-600 hover:underline"
            >
              AI Match Studio
            </Link>{" "}
            to inspect gaps &amp; keywords.
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
