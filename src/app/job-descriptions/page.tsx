"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  Briefcase,
  ArrowRight,
  Search,
  Plus,
  Building2,
  Calendar,
  X,
} from "lucide-react";
import { getJobDescriptions } from "@/lib/api/job-descriptions";
import { useAuth } from "@/lib/auth-context";
import {
  EmptyState,
  SkeletonList,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";

export default function JobDescriptionsPage() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const [search, setSearch] = useState("");

  const { data: jobDescriptions, isLoading } = useQuery({
    queryKey: ["job-descriptions"],
    queryFn: getJobDescriptions,
  });

  const filtered = useMemo(() => {
    if (!jobDescriptions) return [];
    if (!search.trim()) return jobDescriptions;
    const q = search.toLowerCase();
    return jobDescriptions.filter(
      (jd) =>
        jd.title.toLowerCase().includes(q) ||
        jd.companyName?.toLowerCase().includes(q),
    );
  }, [jobDescriptions, search]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {isRecruiter ? "Job Descriptions" : "Browse Open Roles"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isRecruiter
              ? "Manage posted roles, review applicants, and run bulk resume matches"
              : "Explore job postings, check AI compatibility, and submit applications"}
          </p>
        </div>
        {isRecruiter && (
          <Link
            href="/job-descriptions/new"
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
          >
            <Plus size={16} />
            New Job Description
          </Link>
        )}
      </div>

      {/* Search bar (for everyone when jobs exist, or always for candidates) */}
      {(!isRecruiter || (jobDescriptions && jobDescriptions.length > 0)) && (
        <div className="relative max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job title or company..."
            className="w-full border border-slate-200 rounded-xl pl-10 pr-9 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>
      )}

      {isLoading && <SkeletonList count={4} height="h-32" />}

      {!isLoading && filtered.length === 0 && (
        <EmptyState
          icon={Briefcase}
          title={
            search
              ? "No matching jobs found"
              : isRecruiter
                ? "No job descriptions yet"
                : "No open jobs available"
          }
          description={
            search
              ? "Try adjusting your search keywords."
              : isRecruiter
                ? "Create your first job description manually or generate one with AI."
                : "Check back soon for new opportunities."
          }
          actionLabel={
            isRecruiter && !search ? "Create Job Description" : undefined
          }
          actionHref={
            isRecruiter && !search ? "/job-descriptions/new" : undefined
          }
        />
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid gap-3.5"
      >
        {filtered.map((jd) => (
          <motion.div key={jd.id} variants={fadeUpItem}>
            <Link
              href={`/job-descriptions/${jd.id}`}
              className="group block bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-indigo-200 hover:shadow-md hover:shadow-slate-900/[0.04] hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 font-bold text-sm">
                  {jd.companyName
                    ? jd.companyName.charAt(0).toUpperCase()
                    : <Briefcase size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 text-base group-hover:text-indigo-700 transition-colors truncate">
                        {jd.title}
                      </h3>
                      {jd.companyName && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 mt-0.5">
                          <Building2 size={12} />
                          {jd.companyName}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-full shrink-0 tabular-nums">
                      <Calendar size={11} />
                      {new Date(jd.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>

                  <p className="text-sm text-slate-500 mt-2.5 line-clamp-2 leading-relaxed">
                    {jd.rawText}
                  </p>

                  <div className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 group-hover:gap-2 transition-all">
                    View details
                    <ArrowRight size={13} />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
