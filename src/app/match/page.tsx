"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Briefcase,
  FileText,
  Trophy,
  Check,
} from "lucide-react";
import { getJobDescriptions } from "@/lib/api/job-descriptions";
import { getResumes } from "@/lib/api/resumes";
import {
  createCandidateMatch,
  createBulkMatch,
  getResumeSuggestions,
} from "@/lib/api/match";
import { useAuth } from "@/lib/auth-context";
import type { MatchResult } from "@/types";
import { ScoreBadge, ScoreRing } from "@/components/ui/ScoreRing";
import { SkeletonList } from "@/components/ui/MotionPrimitives";

function MatchStudioContent() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const searchParams = useSearchParams();

  const [jobDescriptionId, setJobDescriptionId] = useState(
    searchParams.get("jobDescriptionId") ?? "",
  );
  const [resumeId, setResumeId] = useState(searchParams.get("resumeId") ?? "");
  const [selectedResumeIds, setSelectedResumeIds] = useState<string[]>([]);

  const { data: jobDescriptions, isLoading: loadingJDs } = useQuery({
    queryKey: ["job-descriptions"],
    queryFn: getJobDescriptions,
  });

  const { data: resumes, isLoading: loadingResumes } = useQuery({
    queryKey: ["resumes"],
    queryFn: getResumes,
  });

  const candidateMutation = useMutation({
    mutationFn: createCandidateMatch,
    onSuccess: () => toast.success("Match analysis complete"),
    onError: () => toast.error("Failed to run match. Please try again."),
  });

  const bulkMutation = useMutation({
    mutationFn: createBulkMatch,
    onSuccess: () => toast.success("Bulk match complete"),
    onError: () => toast.error("Failed to run bulk match. Please try again."),
  });

  const toggleResumeSelection = (id: string) => {
    setSelectedResumeIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
    );
  };

  const singleResult = candidateMutation.data;
  const bulkResults = bulkMutation.data;
  const isAnalyzing = candidateMutation.isPending || bulkMutation.isPending;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Studio Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 rounded-full mb-2">
          <Sparkles size={12} /> AI Match Studio
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {isRecruiter ? "Bulk Match Candidates" : "Match Resume to Job"}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isRecruiter
            ? "Select a job description and candidate resumes to automatically rank top fits."
            : "Compare your resume against any job description for an AI score, strengths, and gaps."}
        </p>
      </div>

      {/* Configuration Panel */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-5">
        <div>
          <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            <Briefcase size={14} className="text-indigo-500" />
            1. Job Description
          </label>
          <select
            value={jobDescriptionId}
            onChange={(e) => setJobDescriptionId(e.target.value)}
            disabled={loadingJDs}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          >
            <option value="">
              {loadingJDs ? "Loading jobs..." : "Select a job description"}
            </option>
            {jobDescriptions?.map((jd) => (
              <option key={jd.id} value={jd.id}>
                {jd.title}
                {jd.companyName ? ` — ${jd.companyName}` : ""}
              </option>
            ))}
          </select>
        </div>

        {isRecruiter ? (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <FileText size={14} className="text-violet-500" />
                2. Select Resumes{" "}
                <span className="normal-case font-normal text-slate-400">
                  (leave empty to match all)
                </span>
              </label>
              {resumes && resumes.length > 0 && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-slate-500 tabular-nums">
                    {selectedResumeIds.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedResumeIds(
                        selectedResumeIds.length === resumes.length
                          ? []
                          : resumes.map((r) => r.id),
                      )
                    }
                    className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    {selectedResumeIds.length === resumes.length
                      ? "Clear"
                      : "Select all"}
                  </button>
                </div>
              )}
            </div>
            <div className="border border-slate-200 rounded-xl max-h-60 overflow-y-auto divide-y divide-slate-100 bg-slate-50/40">
              {loadingResumes && (
                <p className="p-4 text-sm text-slate-400">Loading resumes...</p>
              )}
              {!loadingResumes && resumes?.length === 0 && (
                <p className="p-4 text-sm text-slate-400">
                  No resumes available yet.
                </p>
              )}
              {resumes?.map((resume) => {
                const checked = selectedResumeIds.includes(resume.id);
                return (
                  <label
                    key={resume.id}
                    className={`flex items-center gap-3 px-4 py-3 text-sm cursor-pointer transition-colors ${
                      checked
                        ? "bg-indigo-50/60 text-indigo-950"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleResumeSelection(resume.id)}
                      className="sr-only"
                    />
                    <span
                      className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? "bg-indigo-600 border-indigo-600 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {checked && <Check size={11} strokeWidth={3} />}
                    </span>
                    <span className="font-medium truncate">
                      {resume.originalFilename}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : (
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              <FileText size={14} className="text-violet-500" />
              2. Your Resume
            </label>
            <select
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
              disabled={loadingResumes}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="">
                {loadingResumes ? "Loading resumes..." : "Select your resume"}
              </option>
              {resumes?.map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.originalFilename}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
          <motion.button
            whileTap={{ scale: 0.99 }}
            type="button"
            onClick={() =>
              isRecruiter
                ? bulkMutation.mutate({
                    jobDescriptionId,
                    resumeIds: selectedResumeIds.length
                      ? selectedResumeIds
                      : undefined,
                  })
                : candidateMutation.mutate({ jobDescriptionId, resumeId })
            }
            disabled={
              !jobDescriptionId || (!isRecruiter && !resumeId) || isAnalyzing
            }
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm shadow-indigo-600/20 cursor-pointer"
          >
            <Sparkles size={16} />
            {isAnalyzing
              ? "Analyzing with AI..."
              : isRecruiter
                ? "Run Bulk Match"
                : "Run AI Match"}
          </motion.button>

          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-xs font-medium text-indigo-600"
            >
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
              Evaluating skills, experience &amp; role alignment...
            </motion.div>
          )}
        </div>
      </div>

      {/* Candidate single result */}
      {!isRecruiter && singleResult && (
        <MatchResultCard
          result={singleResult}
          resumeId={resumeId}
          jobDescriptionId={jobDescriptionId}
        />
      )}

      {/* Recruiter bulk results */}
      {isRecruiter && bulkResults && bulkResults.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Trophy size={18} className="text-amber-500" />
              Ranked Candidates ({bulkResults.length})
            </h2>
          </div>

          <div className="space-y-3">
            {bulkResults.map((result, index) => (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-200 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                        index === 0
                          ? "bg-amber-100 text-amber-800 border border-amber-200"
                          : index === 1
                            ? "bg-slate-100 text-slate-700 border border-slate-200"
                            : index === 2
                              ? "bg-orange-50 text-orange-700 border border-orange-200"
                              : "bg-slate-50 text-slate-500 border border-slate-200/70"
                      }`}
                    >
                      #{index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {result.resumeFilename}
                      </p>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {result.summary}
                      </p>
                    </div>
                  </div>
                  <ScoreRing score={result.score} size={64} strokeWidth={6} />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default function MatchPage() {
  return (
    <Suspense fallback={<SkeletonList count={2} />}>
      <MatchStudioContent />
    </Suspense>
  );
}

function MatchResultCard({
  result,
  resumeId,
  jobDescriptionId,
}: {
  result: MatchResult;
  resumeId: string;
  jobDescriptionId: string;
}) {
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestionsMutation = useMutation({
    mutationFn: () => getResumeSuggestions({ resumeId, jobDescriptionId }),
    onSuccess: () => setShowSuggestions(true),
    onError: () => toast.error("Failed to get suggestions"),
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Evaluation Complete
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">
            Match Result
          </h2>
          <div className="mt-2">
            <ScoreBadge score={result.score} suffix="% Match" />
          </div>
        </div>
        <ScoreRing score={result.score} size={104} strokeWidth={9} showLabel />
      </div>

      <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
          AI Summary
        </p>
        <p className="text-sm text-slate-700 leading-relaxed">
          {result.summary}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-3 flex items-center gap-1.5">
            <CheckCircle2 size={14} /> Strengths
          </h3>
          <ul className="space-y-2.5">
            {result.strengths.map((s, i) => (
              <li
                key={i}
                className="text-sm text-slate-700 flex items-start gap-2 leading-relaxed"
              >
                <CheckCircle2
                  size={15}
                  className="text-emerald-600 shrink-0 mt-0.5"
                />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-rose-50/60 border border-rose-200/70 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-700 mb-3 flex items-center gap-1.5">
            <XCircle size={14} /> Gaps
          </h3>
          <ul className="space-y-2.5">
            {result.gaps.map((g, i) => (
              <li
                key={i}
                className="text-sm text-slate-700 flex items-start gap-2 leading-relaxed"
              >
                <XCircle
                  size={15}
                  className="text-rose-500 shrink-0 mt-0.5"
                />
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {!showSuggestions && (
        <div className="pt-2">
          <button
            type="button"
            onClick={() => suggestionsMutation.mutate()}
            disabled={suggestionsMutation.isPending}
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-4 py-2.5 rounded-xl hover:bg-indigo-100/70 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Lightbulb size={16} className="text-amber-500" />
            {suggestionsMutation.isPending
              ? "Generating AI Suggestions..."
              : "Get Improvement Suggestions"}
          </button>
        </div>
      )}

      <AnimatePresence>
        {showSuggestions && suggestionsMutation.data && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.3 }}
            className="border-t border-slate-100 pt-6 space-y-5 overflow-hidden"
          >
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Lightbulb size={18} className="text-amber-500" />
              How to Improve Your Resume
            </h3>

            <p className="text-sm text-slate-700 leading-relaxed bg-amber-50/80 border border-amber-200/70 p-4 rounded-xl">
              {suggestionsMutation.data.overallAdvice}
            </p>

            {suggestionsMutation.data.missingKeywords.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                  Missing Keywords
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestionsMutation.data.missingKeywords.map((kw, i) => (
                    <span
                      key={i}
                      className="text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/70 px-3 py-1 rounded-full"
                    >
                      + {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                Actionable Tips
              </p>
              <ul className="space-y-2">
                {suggestionsMutation.data.improvementTips.map((tip, i) => (
                  <li
                    key={i}
                    className="text-sm text-slate-700 flex items-start gap-2.5 bg-slate-50 border border-slate-200/60 px-3.5 py-2.5 rounded-xl"
                  >
                    <span className="text-amber-500 font-bold shrink-0">→</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
