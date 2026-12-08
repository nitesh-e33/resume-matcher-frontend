"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Globe,
  Search,
  MapPin,
  ExternalLink,
  Sparkles,
  Building2,
  Clock,
  IndianRupee,
  Info,
  FileText,
  CheckCircle2,
  XCircle,
  MailCheck,
  Lightbulb,
  Copy,
  X,
} from "lucide-react";
import { searchExternalJobs } from "@/lib/api/external-jobs";
import { getResumes } from "@/lib/api/resumes";
import {
  createExternalMatch,
  generateCoverLetter,
  getResumeSuggestions,
} from "@/lib/api/match";
import type { ExternalJob } from "@/types";
import { ModalShell } from "@/components/ui/ModalShell";
import { ScoreBadge, ScoreRing } from "@/components/ui/ScoreRing";
import {
  EmptyState,
  SkeletonList,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";

const quickQueries = [
  "Software Developer",
  "React Next.js",
  "Node.js Backend",
  "Full Stack",
  "Python AI",
];

function getPublisherStyle(publisher: string): string {
  const p = publisher.toLowerCase();
  if (p.includes("linkedin")) {
    return "bg-sky-50 text-sky-700 border-sky-200";
  }
  if (p.includes("indeed")) {
    return "bg-indigo-50 text-indigo-700 border-indigo-200";
  }
  if (p.includes("glassdoor")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (p.includes("naukri")) {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }
  if (p.includes("remotive")) {
    return "bg-violet-50 text-violet-700 border-violet-200";
  }
  return "bg-amber-50 text-amber-700 border-amber-200";
}

export default function LiveJobsPage() {
  const [queryInput, setQueryInput] = useState("Software Developer");
  const [locationInput, setLocationInput] = useState("");
  const [remoteOnlyInput, setRemoteOnlyInput] = useState(false);

  const [submittedSearch, setSubmittedSearch] = useState({
    query: "Software Developer",
    location: "",
    remoteOnly: false,
    page: 1,
  });

  const [selectedJobForDetail, setSelectedJobForDetail] =
    useState<ExternalJob | null>(null);
  const [matchTargetJob, setMatchTargetJob] = useState<ExternalJob | null>(
    null,
  );
  const [selectedResumeId, setSelectedResumeId] = useState("");

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["external-jobs", submittedSearch],
    queryFn: () => searchExternalJobs(submittedSearch),
  });

  const { data: resumes, isLoading: loadingResumes } = useQuery({
    queryKey: ["resumes"],
    queryFn: getResumes,
  });

  const matchMutation = useMutation({
    mutationFn: createExternalMatch,
    onSuccess: () => toast.success("Match analysis complete"),
    onError: () => toast.error("Failed to run match. Please try again."),
  });

  const suggestionsMutation = useMutation({
    mutationFn: getResumeSuggestions,
    onError: () => toast.error("Failed to generate suggestions"),
  });

  const coverLetterMutation = useMutation({
    mutationFn: generateCoverLetter,
    onError: () => toast.error("Failed to draft cover letter"),
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedSearch({
      query: queryInput.trim() || "Software Developer",
      location: locationInput.trim(),
      remoteOnly: remoteOnlyInput,
      page: 1,
    });
  };

  const openMatchModal = (job: ExternalJob) => {
    setMatchTargetJob(job);
    matchMutation.reset();
    suggestionsMutation.reset();
    coverLetterMutation.reset();
    if (!selectedResumeId && resumes && resumes.length > 0) {
      setSelectedResumeId(resumes[0].id);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 rounded-full mb-2">
            <Globe size={12} /> Live External Job Feed
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Live Jobs &amp; Instant AI Match
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Discover real-world job postings, check your resume match score, and
            apply directly on the source platform.
          </p>
        </div>

        {data && (
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border self-start sm:self-auto ${
              data.provider === "jsearch"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-slate-100 text-slate-700 border-slate-200"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                data.provider === "jsearch" ? "bg-emerald-500" : "bg-indigo-500"
              }`}
            />
            {data.provider === "jsearch"
              ? "LinkedIn & Indeed Feed Active"
              : "Public Live Feed (Remotive & Arbeitnow)"}
          </span>
        )}
      </div>

      {/* Notice Banner when on public fallback */}
      {data?.notice && (
        <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 px-4 py-3 flex items-start gap-3 text-xs text-indigo-900">
          <Info size={16} className="text-indigo-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{data.notice}</p>
        </div>
      )}

      {/* Search Form */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs space-y-3.5"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Role, skills, or keywords (e.g. Node.js Developer)"
              className="w-full border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="md:col-span-4 relative">
            <MapPin
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              placeholder="Location (e.g. India, Bangalore, Remote)"
              className="w-full border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={remoteOnlyInput}
                onChange={(e) => setRemoteOnlyInput(e.target.checked)}
                className="accent-indigo-600 rounded"
              />
              Remote
            </label>
            <button
              type="submit"
              disabled={isFetching}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
            >
              {isFetching ? "Searching..." : "Search"}
            </button>
          </div>
        </div>

        {/* Quick Preset Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-400 mr-1">
            Quick search:
          </span>
          {quickQueries.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setQueryInput(q);
                setSubmittedSearch((prev) => ({ ...prev, query: q, page: 1 }));
              }}
              className={`text-xs font-medium px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                submittedSearch.query === q
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {q}
            </button>
          ))}
        </div>
      </form>

      {isLoading && <SkeletonList count={5} height="h-36" />}

      {!isLoading && data && data.jobs.length === 0 && (
        <EmptyState
          icon={Globe}
          title="No live jobs found for this search"
          description="Try broadening your role keywords or clearing the location/remote filter."
        />
      )}

      {/* Jobs Grid */}
      {!isLoading && data && data.jobs.length > 0 && (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid gap-3.5"
        >
          {data.jobs.map((job) => (
            <motion.div
              key={job.id}
              variants={fadeUpItem}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-200 hover:shadow-md hover:shadow-slate-900/[0.04] transition-all"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0 overflow-hidden font-bold text-slate-600 text-sm">
                    {job.companyLogo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={job.companyLogo}
                        alt={job.companyName}
                        className="w-full h-full object-contain p-1 bg-white"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display =
                            "none";
                        }}
                      />
                    ) : (
                      job.companyName.charAt(0).toUpperCase()
                    )}
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900 text-base">
                        {job.title}
                      </h3>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getPublisherStyle(
                          job.publisher,
                        )}`}
                      >
                        Posted on {job.publisher}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <Building2 size={12} className="text-slate-400" />
                        {job.companyName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} className="text-slate-400" />
                        {job.location}
                      </span>
                      {job.isRemote && (
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          Remote
                        </span>
                      )}
                      {job.employmentType && (
                        <span className="inline-flex items-center gap-1 capitalize">
                          <Clock size={12} className="text-slate-400" />
                          {job.employmentType}
                        </span>
                      )}
                      {job.salaryRange && (
                        <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-700">
                          <IndianRupee size={11} />
                          {job.salaryRange}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed pt-1">
                      {job.description}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openMatchModal(job)}
                    className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-colors shadow-xs shadow-indigo-600/20 cursor-pointer"
                  >
                    <Sparkles size={14} />
                    Match My Resume
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedJobForDetail(job)}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      View JD
                    </button>
                    <a
                      href={job.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/70 hover:bg-indigo-100/70 transition-colors"
                    >
                      Apply on {job.publisher}
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination for JSearch */}
      {data?.provider === "jsearch" && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={submittedSearch.page <= 1 || isFetching}
            onClick={() =>
              setSubmittedSearch((prev) => ({
                ...prev,
                page: Math.max(1, prev.page - 1),
              }))
            }
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            Previous
          </button>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            Page {submittedSearch.page}
          </span>
          <button
            type="button"
            disabled={isFetching || (data?.jobs.length ?? 0) === 0}
            onClick={() =>
              setSubmittedSearch((prev) => ({
                ...prev,
                page: prev.page + 1,
              }))
            }
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            Next Page
          </button>
        </div>
      )}

      {/* Full JD Preview Modal */}
      <ModalShell
        isOpen={!!selectedJobForDetail}
        onClose={() => setSelectedJobForDetail(null)}
        maxWidth="max-w-2xl"
      >
        {selectedJobForDetail && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
              <div>
                <span
                  className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border mb-1.5 ${getPublisherStyle(
                    selectedJobForDetail.publisher,
                  )}`}
                >
                  Posted on {selectedJobForDetail.publisher}
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedJobForDetail.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedJobForDetail.companyName} ·{" "}
                  {selectedJobForDetail.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJobForDetail(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 border border-slate-200/70 rounded-xl p-4">
              {selectedJobForDetail.description}
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <a
                href={selectedJobForDetail.applyLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50"
              >
                Apply on {selectedJobForDetail.publisher}
                <ExternalLink size={13} />
              </a>
              <button
                type="button"
                onClick={() => {
                  const job = selectedJobForDetail;
                  setSelectedJobForDetail(null);
                  openMatchModal(job);
                }}
                className="inline-flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
              >
                <Sparkles size={14} />
                Match My Resume
              </button>
            </div>
          </div>
        )}
      </ModalShell>

      {/* External Job AI Match & Toolkit Modal */}
      <ModalShell
        isOpen={!!matchTargetJob}
        onClose={() => setMatchTargetJob(null)}
        maxWidth="max-w-3xl"
      >
        {matchTargetJob && (
          <div className="space-y-5 max-h-[80vh] overflow-y-auto pr-1">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
              <div>
                <span
                  className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border mb-1.5 ${getPublisherStyle(
                    matchTargetJob.publisher,
                  )}`}
                >
                  {matchTargetJob.publisher} Job Match
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {matchTargetJob.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {matchTargetJob.companyName} · {matchTargetJob.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMatchTargetJob(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Resume Selector & Run Match */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end bg-slate-50 border border-slate-200/70 rounded-xl p-4">
              <div className="flex-1">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  <FileText size={13} className="text-indigo-500" />
                  Select Your Resume
                </label>
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  disabled={loadingResumes}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="">
                    {loadingResumes
                      ? "Loading resumes..."
                      : "Choose your PDF resume"}
                  </option>
                  {resumes?.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.originalFilename}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={!selectedResumeId || matchMutation.isPending}
                onClick={() =>
                  matchMutation.mutate({
                    resumeId: selectedResumeId,
                    jobDescriptionText: matchTargetJob.description,
                    jobTitle: matchTargetJob.title,
                  })
                }
                className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors cursor-pointer shrink-0"
              >
                <Sparkles size={15} />
                {matchMutation.isPending ? "Analyzing..." : "Run AI Match"}
              </button>
            </div>

            {/* Match Result */}
            {matchMutation.data && (
              <div className="space-y-5 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-5">
                  <div className="space-y-1.5">
                    <ScoreBadge
                      score={matchMutation.data.score}
                      suffix="% Match"
                    />
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {matchMutation.data.summary}
                    </p>
                  </div>
                  <ScoreRing
                    score={matchMutation.data.score}
                    size={90}
                    strokeWidth={8}
                    showLabel
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2.5 flex items-center gap-1.5">
                      <CheckCircle2 size={14} /> Strengths
                    </h4>
                    <ul className="space-y-2">
                      {matchMutation.data.strengths.map((s, i) => (
                        <li
                          key={i}
                          className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed"
                        >
                          <CheckCircle2
                            size={13}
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
                      {matchMutation.data.gaps.map((g, i) => (
                        <li
                          key={i}
                          className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed"
                        >
                          <XCircle
                            size={13}
                            className="text-rose-500 shrink-0 mt-0.5"
                          />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Extra AI Actions for External Job */}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={suggestionsMutation.isPending}
                    onClick={() =>
                      suggestionsMutation.mutate({
                        resumeId: selectedResumeId,
                        jobDescriptionText: matchTargetJob.description,
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl hover:bg-amber-100/70 disabled:opacity-50 cursor-pointer"
                  >
                    <Lightbulb size={14} />
                    {suggestionsMutation.isPending
                      ? "Analyzing Keywords..."
                      : "Missing Keywords & Tips"}
                  </button>

                  <button
                    type="button"
                    disabled={coverLetterMutation.isPending}
                    onClick={() =>
                      coverLetterMutation.mutate({
                        resumeId: selectedResumeId,
                        jobDescriptionText: matchTargetJob.description,
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3.5 py-2 rounded-xl hover:bg-indigo-100/70 disabled:opacity-50 cursor-pointer"
                  >
                    <MailCheck size={14} />
                    {coverLetterMutation.isPending
                      ? "Drafting Cover Letter..."
                      : "Generate Cover Letter"}
                  </button>

                  <a
                    href={matchTargetJob.applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-xl ml-auto"
                  >
                    Apply on {matchTargetJob.publisher}
                    <ExternalLink size={13} />
                  </a>
                </div>

                {suggestionsMutation.data && (
                  <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 space-y-2.5">
                    <p className="text-xs font-bold text-amber-900">
                      Optimization Advice
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {suggestionsMutation.data.overallAdvice}
                    </p>
                    {suggestionsMutation.data.missingKeywords.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {suggestionsMutation.data.missingKeywords.map(
                          (kw, i) => (
                            <span
                              key={i}
                              className="text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full"
                            >
                              + {kw}
                            </span>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                )}

                {coverLetterMutation.data && (
                  <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-indigo-900">
                        {coverLetterMutation.data.subject}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(
                            coverLetterMutation.data.coverLetter,
                          );
                          toast.success("Cover letter copied!");
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-white border border-indigo-200 px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        <Copy size={12} /> Copy
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {coverLetterMutation.data.coverLetter}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </ModalShell>
    </div>
  );
}
