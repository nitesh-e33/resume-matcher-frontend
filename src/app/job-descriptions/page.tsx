"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Briefcase,
  ArrowRight,
  Search,
  Plus,
  Building2,
  Calendar,
  MapPin,
  Bookmark,
  Clock,
  IndianRupee,
  X,
} from "lucide-react";
import {
  getJobDescriptions,
  getSavedJobs,
  toggleJobBookmark,
} from "@/lib/api/job-descriptions";
import { useAuth } from "@/lib/auth-context";
import {
  EmptyState,
  SkeletonList,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";
import { Pagination } from "@/components/ui/Pagination";

const PAGE_SIZE = 9;

export default function JobDescriptionsPage() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState("all");
  const [tab, setTab] = useState<"all" | "saved">("all");
  const [page, setPage] = useState(1);

  const { data: jobDescriptions, isLoading } = useQuery({
    queryKey: ["job-descriptions"],
    queryFn: getJobDescriptions,
  });

  const { data: savedJobs } = useQuery({
    queryKey: ["saved-jobs"],
    queryFn: getSavedJobs,
    enabled: !isRecruiter,
  });

  const savedIds = useMemo(
    () => new Set((savedJobs ?? []).map((j) => j.id)),
    [savedJobs],
  );

  const bookmarkMutation = useMutation({
    mutationFn: toggleJobBookmark,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["saved-jobs"] });
      toast.success(
        res.saved ? "Saved to your bookmarks" : "Removed from bookmarks",
      );
    },
    onError: () => toast.error("Failed to update bookmark"),
  });

  const filtered = useMemo(() => {
    const base =
      !isRecruiter && tab === "saved"
        ? (savedJobs ?? [])
        : (jobDescriptions ?? []);

    return base.filter((jd) => {
      if (workModeFilter !== "all") {
        if ((jd.workMode ?? "").toLowerCase() !== workModeFilter) return false;
      }
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        jd.title.toLowerCase().includes(q) ||
        jd.companyName?.toLowerCase().includes(q) ||
        jd.location?.toLowerCase().includes(q)
      );
    });
  }, [jobDescriptions, savedJobs, isRecruiter, tab, workModeFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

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
              : "Explore open roles, bookmark favorites, and check your AI fit"}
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

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title, company, or location..."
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

        <div className="flex flex-wrap items-center gap-2">
          {!isRecruiter && (
            <div className="flex items-center bg-white border border-slate-200/80 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setTab("all");
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  tab === "all"
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-200/70"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                All Jobs
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("saved");
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  tab === "saved"
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-200/70"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Bookmark size={12} />
                Saved
                {savedJobs && savedJobs.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-indigo-100 text-indigo-700 text-[10px] tabular-nums">
                    {savedJobs.length}
                  </span>
                )}
              </button>
            </div>
          )}

          <div className="flex items-center bg-white border border-slate-200/80 p-1 rounded-xl">
            {["all", "remote", "hybrid", "onsite"].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setWorkModeFilter(mode);
                  setPage(1);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  workModeFilter === mode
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

      {isLoading && <SkeletonList count={4} height="h-32" />}

      {!isLoading && filtered.length === 0 && (
        <EmptyState
          icon={tab === "saved" ? Bookmark : Briefcase}
          title={
            tab === "saved"
              ? "No saved jobs yet"
              : search || workModeFilter !== "all"
                ? "No matching jobs found"
                : isRecruiter
                  ? "No job descriptions yet"
                  : "No open jobs available"
          }
          description={
            tab === "saved"
              ? "Bookmark interesting roles while browsing to revisit them anytime."
              : search || workModeFilter !== "all"
                ? "Try clearing your search or work-mode filter."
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
        {paginated.map((jd) => {
          const isSaved = savedIds.has(jd.id);
          return (
            <motion.div key={jd.id} variants={fadeUpItem}>
              <Link
                href={`/job-descriptions/${jd.id}`}
                className="group block bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-indigo-200 hover:shadow-md hover:shadow-slate-900/[0.04] hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 font-bold text-sm">
                    {jd.companyName ? (
                      jd.companyName.charAt(0).toUpperCase()
                    ) : (
                      <Briefcase size={18} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-slate-900 text-base group-hover:text-indigo-700 transition-colors truncate">
                            {jd.title}
                          </h3>
                          {jd.isOpen === false && (
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                              Closed
                            </span>
                          )}
                        </div>
                        {jd.companyName && (
                          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 mt-0.5">
                            <Building2 size={12} />
                            {jd.companyName}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!isRecruiter && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              bookmarkMutation.mutate(jd.id);
                            }}
                            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                              isSaved
                                ? "bg-indigo-50 border-indigo-200 text-indigo-600"
                                : "bg-white border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200"
                            }`}
                            aria-label={isSaved ? "Remove bookmark" : "Save job"}
                          >
                            <Bookmark
                              size={14}
                              fill={isSaved ? "currentColor" : "none"}
                            />
                          </button>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-full tabular-nums">
                          <Calendar size={11} />
                          {new Date(jd.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Metadata Pills */}
                    {(jd.location ||
                      jd.workMode ||
                      jd.employmentType ||
                      jd.experienceLevel ||
                      jd.salaryRange) && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        {jd.location && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100/80 px-2.5 py-0.5 rounded-full">
                            <MapPin size={10} className="text-slate-400" />
                            {jd.location}
                          </span>
                        )}
                        {jd.workMode && (
                          <span className="text-[11px] font-medium capitalize text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                            {jd.workMode}
                          </span>
                        )}
                        {jd.employmentType && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium capitalize text-slate-600 bg-slate-100/80 px-2.5 py-0.5 rounded-full">
                            <Clock size={10} className="text-slate-400" />
                            {jd.employmentType}
                          </span>
                        )}
                        {jd.experienceLevel && (
                          <span className="text-[11px] font-medium text-slate-600 bg-slate-100/80 px-2.5 py-0.5 rounded-full">
                            {jd.experienceLevel}
                          </span>
                        )}
                        {jd.salaryRange && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                            <IndianRupee size={10} />
                            {jd.salaryRange}
                          </span>
                        )}
                      </div>
                    )}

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
          );
        })}
      </motion.div>

      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  );
}
