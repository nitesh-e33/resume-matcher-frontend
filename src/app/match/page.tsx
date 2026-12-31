"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
  MailCheck,
  PenLine,
  MessageSquareCode,
  Copy,
  Send,
  ChevronDown,
  ShieldCheck,
  ArrowRight,
  Search,
  UploadCloud,
  UserPlus,
  Loader2,
  X,
  Calendar,
} from "lucide-react";
import { getJobDescriptions } from "@/lib/api/job-descriptions";
import { getResumes, uploadResumesBulk } from "@/lib/api/resumes";
import {
  createCandidateMatch,
  createBulkMatch,
  getResumeSuggestions,
  generateCoverLetter,
  rewriteResumeBullets,
  generateInterviewPrep,
  evaluateInterviewAnswer,
} from "@/lib/api/match";
import { useAuth } from "@/lib/auth-context";
import type { MatchResult, InterviewEvaluationResult } from "@/types";
import { ScoreBadge, ScoreRing } from "@/components/ui/ScoreRing";
import { SkeletonList } from "@/components/ui/MotionPrimitives";
import {
  AuthenticityCard,
  AuthenticityRiskBadge,
} from "@/components/AuthenticityCard";
import { AddManualCandidateModal } from "@/components/AddManualCandidateModal";

function MatchStudioContent() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const quickUploadRef = useRef<HTMLInputElement>(null);

  const [jobDescriptionId, setJobDescriptionId] = useState(
    searchParams.get("jobDescriptionId") ?? "",
  );
  const [resumeId, setResumeId] = useState(searchParams.get("resumeId") ?? "");
  const [selectedResumeIds, setSelectedResumeIds] = useState<string[]>(() => {
    const raw = searchParams.get("resumeIds");
    return raw
      ? raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
  });
  const [resumeSearch, setResumeSearch] = useState("");
  const [resumeSourceFilter, setResumeSourceFilter] = useState<
    "all" | "recruiter_sourced" | "candidate_self"
  >("all");
  const [isQuickUploading, setIsQuickUploading] = useState(false);

  // Add-to-pipeline modal from bulk match results
  const [pipelineTarget, setPipelineTarget] = useState<MatchResult | null>(
    null,
  );
  const [addedResumeIds, setAddedResumeIds] = useState<Set<string>>(new Set());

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

  const filteredResumes = useMemo(() => {
    const list = resumes ?? [];
    const q = resumeSearch.trim().toLowerCase();
    return list.filter((r) => {
      if (resumeSourceFilter !== "all" && r.source !== resumeSourceFilter) {
        return false;
      }
      if (!q) return true;
      return (
        r.originalFilename.toLowerCase().includes(q) ||
        (r.uploadedByName ?? "").toLowerCase().includes(q)
      );
    });
  }, [resumes, resumeSearch, resumeSourceFilter]);

  const handleQuickUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const pdfs = files.filter((f) => f.type === "application/pdf");
    if (pdfs.length === 0) {
      toast.error("Please select PDF files only");
      return;
    }
    setIsQuickUploading(true);
    try {
      const res = await uploadResumesBulk(pdfs.slice(0, 10));
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      if (res.uploaded.length > 0) {
        setSelectedResumeIds((prev) => {
          const next = new Set(prev);
          res.uploaded.forEach((r) => next.add(r.id));
          return Array.from(next);
        });
        toast.success(
          `Uploaded & selected ${res.uploaded.length} resume${res.uploaded.length > 1 ? "s" : ""}`,
        );
      }
      if (res.failed.length > 0) {
        toast.error(`${res.failed.length} file(s) failed to process`);
      }
    } catch {
      toast.error("Failed to upload PDFs");
    } finally {
      setIsQuickUploading(false);
    }
  };

  const singleResult = candidateMutation.data;
  const bulkResults = bulkMutation.data;
  const isAnalyzing = candidateMutation.isPending || bulkMutation.isPending;

  const allFilteredSelected =
    filteredResumes.length > 0 &&
    filteredResumes.every((r) => selectedResumeIds.includes(r.id));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <input
        ref={quickUploadRef}
        type="file"
        accept="application/pdf"
        multiple
        className="hidden"
        onChange={(e) => {
          void handleQuickUpload(e.target.files);
          e.target.value = "";
        }}
      />
      {/* Studio Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 rounded-full mb-2">
          <Sparkles size={12} /> AI Match Studio
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {isRecruiter ? "Bulk Match Candidates" : "Match & AI Career Toolkit"}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isRecruiter
            ? "Select a job description and candidate resumes to automatically rank top fits."
            : "Score your resume, rewrite weak bullets, generate a tailored cover letter, and practice mock interviews."}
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
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <FileText size={14} className="text-violet-500" />
                2. Select Resumes
                <span className="normal-case font-normal text-slate-400">
                  (leave empty to match all)
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/70 font-semibold text-indigo-700 tabular-nums">
                  {selectedResumeIds.length} selected
                </span>
                <button
                  type="button"
                  onClick={() => quickUploadRef.current?.click()}
                  disabled={isQuickUploading}
                  className="inline-flex items-center gap-1.5 font-semibold px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {isQuickUploading ? (
                    <>
                      <Loader2 size={12} className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <UploadCloud size={13} />
                      Quick Upload PDFs
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Search + Source Filter + Select All Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-xl p-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={resumeSearch}
                  onChange={(e) => setResumeSearch(e.target.value)}
                  placeholder="Search PDF filename or candidate..."
                  className="w-full border border-slate-200 rounded-lg pl-8 pr-7 py-1.5 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                {resumeSearch && (
                  <button
                    type="button"
                    onClick={() => setResumeSearch("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex items-center bg-white border border-slate-200/80 p-0.5 rounded-lg">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "recruiter_sourced", label: "HR Uploaded" },
                      { id: "candidate_self", label: "Applicants" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setResumeSourceFilter(opt.id)}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                        resumeSourceFilter === opt.id
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {filteredResumes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (allFilteredSelected) {
                        const filteredSet = new Set(
                          filteredResumes.map((r) => r.id),
                        );
                        setSelectedResumeIds((prev) =>
                          prev.filter((id) => !filteredSet.has(id)),
                        );
                      } else {
                        setSelectedResumeIds((prev) => {
                          const next = new Set(prev);
                          filteredResumes.forEach((r) => next.add(r.id));
                          return Array.from(next);
                        });
                      }
                    }}
                    className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 px-2 py-1 rounded-lg hover:bg-indigo-50 cursor-pointer"
                  >
                    {allFilteredSelected ? "Unselect all" : "Select shown"}
                  </button>
                )}
                {selectedResumeIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedResumeIds([])}
                    className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-lg hover:bg-rose-50 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Selectable Card Grid */}
            <div className="border border-slate-200 rounded-xl max-h-72 overflow-y-auto bg-slate-50/40 p-2.5">
              {loadingResumes && (
                <p className="p-4 text-sm text-slate-400 text-center">
                  Loading resumes...
                </p>
              )}
              {!loadingResumes && filteredResumes.length === 0 && (
                <div className="p-8 text-center space-y-2">
                  <p className="text-sm font-medium text-slate-500">
                    {resumes?.length === 0
                      ? "No resumes available yet."
                      : "No resumes match your search or filter."}
                  </p>
                  <button
                    type="button"
                    onClick={() => quickUploadRef.current?.click()}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    <UploadCloud size={13} />
                    Upload PDF resumes now
                  </button>
                </div>
              )}

              {!loadingResumes && filteredResumes.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filteredResumes.map((resume) => {
                    const checked = selectedResumeIds.includes(resume.id);
                    const isHrSourced = resume.source === "recruiter_sourced";
                    return (
                      <label
                        key={resume.id}
                        className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                          checked
                            ? "bg-indigo-50/80 border-indigo-300 ring-1 ring-indigo-200"
                            : "bg-white border-slate-200/80 hover:border-indigo-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleResumeSelection(resume.id)}
                          className="sr-only"
                        />
                        <span
                          className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? "bg-indigo-600 border-indigo-600 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {checked && <Check size={11} strokeWidth={3} />}
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-xs font-semibold text-slate-900 truncate font-mono">
                            {resume.originalFilename}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                                isHrSourced
                                  ? "bg-amber-50 text-amber-800 border border-amber-200/70"
                                  : "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                              }`}
                            >
                              {isHrSourced ? "HR Uploaded" : "Candidate"}
                            </span>
                            {resume.uploadedByName && (
                              <span className="text-[10px] text-slate-500 truncate max-w-[110px]">
                                {resume.uploadedByName}
                              </span>
                            )}
                            {resume.createdAt && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-400">
                                <Calendar size={9} />
                                {new Date(resume.createdAt).toLocaleDateString(
                                  "en-IN",
                                  { day: "numeric", month: "short" },
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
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

      {/* Candidate single result + AI Career Toolkit */}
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
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {result.authenticity && (
                          <AuthenticityRiskBadge
                            riskLevel={result.authenticity.riskLevel}
                            score={result.authenticity.authenticityScore}
                          />
                        )}
                        {result.resumeId &&
                          (addedResumeIds.has(result.resumeId) ? (
                            <Link
                              href={`/job-descriptions/${jobDescriptionId}/applicants`}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg"
                            >
                              <CheckCircle2 size={13} />
                              In Pipeline · Open
                              <ArrowRight size={12} />
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPipelineTarget(result)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              <UserPlus size={13} />
                              Add to Pipeline
                            </button>
                          ))}
                        <Link
                          href={`/match/history/${result.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200/80 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <ShieldCheck size={13} />
                          Check Authenticity &amp; Full Report
                          <ArrowRight size={12} />
                        </Link>
                      </div>
                    </div>
                  </div>
                  <ScoreRing score={result.score} size={64} strokeWidth={6} />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Add Referral / Manually Uploaded Candidate to Pipeline Modal */}
      {isRecruiter && jobDescriptionId && (
        <AddManualCandidateModal
          isOpen={!!pipelineTarget}
          onClose={() => setPipelineTarget(null)}
          jobDescriptionId={jobDescriptionId}
          presetResumeId={pipelineTarget?.resumeId}
          presetResumeFilename={pipelineTarget?.resumeFilename}
          presetMatchResultId={pipelineTarget?.id}
          presetMatchScore={pipelineTarget?.score}
          onSuccess={(addedId) =>
            setAddedResumeIds((prev) => new Set(prev).add(addedId))
          }
        />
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

type StudioTab =
  | "overview"
  | "authenticity"
  | "polish"
  | "cover-letter"
  | "interview";

function MatchResultCard({
  result,
  resumeId,
  jobDescriptionId,
}: {
  result: MatchResult;
  resumeId: string;
  jobDescriptionId: string;
}) {
  const [activeTab, setActiveTab] = useState<StudioTab>("overview");
  const [tone, setTone] = useState("professional");
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(0);
  const [practiceAnswers, setPracticeAnswers] = useState<
    Record<number, string>
  >({});
  const [evaluations, setEvaluations] = useState<
    Record<number, InterviewEvaluationResult>
  >({});
  const [evaluatingIndex, setEvaluatingIndex] = useState<number | null>(null);

  const suggestionsMutation = useMutation({
    mutationFn: () => getResumeSuggestions({ resumeId, jobDescriptionId }),
    onError: () => toast.error("Failed to get suggestions"),
  });

  const bulletsMutation = useMutation({
    mutationFn: () => rewriteResumeBullets({ resumeId, jobDescriptionId }),
    onError: () => toast.error("Failed to rewrite bullets"),
  });

  const coverLetterMutation = useMutation({
    mutationFn: () =>
      generateCoverLetter({ resumeId, jobDescriptionId, tone }),
    onError: () => toast.error("Failed to generate cover letter"),
  });

  const interviewMutation = useMutation({
    mutationFn: () => generateInterviewPrep({ resumeId, jobDescriptionId }),
    onError: () => toast.error("Failed to generate interview questions"),
  });

  const handleEvaluate = async (idx: number, question: string) => {
    const answer = practiceAnswers[idx]?.trim() ?? "";
    if (answer.length < 10) {
      toast.error("Please write at least 10 characters to evaluate.");
      return;
    }
    setEvaluatingIndex(idx);
    try {
      const evaluation = await evaluateInterviewAnswer({
        jobDescriptionId,
        question,
        answer,
      });
      setEvaluations((prev) => ({ ...prev, [idx]: evaluation }));
    } catch {
      toast.error("Failed to evaluate answer");
    } finally {
      setEvaluatingIndex(null);
    }
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const tabs: {
    id: StudioTab;
    label: string;
    icon: React.ComponentType<{ size?: number }>;
  }[] = [
    { id: "overview", label: "Match & Gaps", icon: Sparkles },
    { id: "authenticity", label: "Authenticity", icon: ShieldCheck },
    { id: "polish", label: "Resume Polish", icon: PenLine },
    { id: "cover-letter", label: "Cover Letter", icon: MailCheck },
    { id: "interview", label: "Mock Interview", icon: MessageSquareCode },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
    >
      {/* Top Score Header */}
      <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Evaluation Complete
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">
            Match Analysis &amp; AI Career Toolkit
          </h2>
          <div className="mt-2">
            <ScoreBadge score={result.score} suffix="% Match" />
          </div>
        </div>
        <ScoreRing score={result.score} size={98} strokeWidth={8} showLabel />
      </div>

      {/* Studio Tabs */}
      <div className="px-6 py-3 bg-slate-50/70 border-b border-slate-200/70 flex flex-wrap gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "text-indigo-700"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="match-studio-tab"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 bg-white rounded-xl border border-slate-200/80 shadow-xs"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Icon size={14} />
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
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
            </motion.div>
          )}

          {activeTab === "authenticity" && (
            <motion.div
              key="authenticity"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
            >
              <AuthenticityCard match={result} />
            </motion.div>
          )}

          {activeTab === "polish" && (
            <motion.div
              key="polish"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              {/* Improvement Suggestions */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                      <Lightbulb size={17} className="text-amber-500" />
                      Keyword Gaps &amp; Strategy
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Identify missing JD keywords and high-priority resume edits.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => suggestionsMutation.mutate()}
                    disabled={suggestionsMutation.isPending}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3.5 py-2 rounded-xl hover:bg-indigo-100/70 disabled:opacity-50 cursor-pointer"
                  >
                    <Lightbulb size={14} />
                    {suggestionsMutation.isPending
                      ? "Analyzing..."
                      : suggestionsMutation.data
                        ? "Regenerate"
                        : "Analyze Gaps"}
                  </button>
                </div>

                {suggestionsMutation.data && (
                  <div className="space-y-4">
                    <p className="text-sm text-slate-700 leading-relaxed bg-amber-50/80 border border-amber-200/70 p-4 rounded-xl">
                      {suggestionsMutation.data.overallAdvice}
                    </p>

                    {suggestionsMutation.data.missingKeywords.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                          Missing Keywords
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {suggestionsMutation.data.missingKeywords.map(
                            (kw, i) => (
                              <span
                                key={i}
                                className="text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/70 px-3 py-1 rounded-full"
                              >
                                + {kw}
                              </span>
                            ),
                          )}
                        </div>
                      </div>
                    )}

                    <ul className="space-y-2">
                      {suggestionsMutation.data.improvementTips.map((tip, i) => (
                        <li
                          key={i}
                          className="text-sm text-slate-700 flex items-start gap-2.5 bg-slate-50 border border-slate-200/60 px-3.5 py-2.5 rounded-xl"
                        >
                          <span className="text-amber-500 font-bold shrink-0">
                            →
                          </span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* AI Bullet Rewriter */}
              <div className="border-t border-slate-100 pt-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                      <PenLine size={17} className="text-indigo-600" />
                      AI Bullet Rewriter
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Rewrite weak resume statements into high-impact, ATS-aligned
                      bullets.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => bulletsMutation.mutate()}
                    disabled={bulletsMutation.isPending}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-white bg-indigo-600 px-3.5 py-2 rounded-xl hover:bg-indigo-700 disabled:opacity-50 cursor-pointer shadow-xs"
                  >
                    <Sparkles size={14} />
                    {bulletsMutation.isPending
                      ? "Rewriting..."
                      : bulletsMutation.data
                        ? "Rewrite Again"
                        : "Rewrite Resume Bullets"}
                  </button>
                </div>

                {bulletsMutation.data && (
                  <div className="space-y-3">
                    {bulletsMutation.data.bullets.map((b, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-200/80 p-4 space-y-2.5 bg-slate-50/40"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                            Before
                          </span>
                          <p className="text-xs text-slate-500 line-through mt-0.5">
                            {b.original}
                          </p>
                        </div>
                        <div className="bg-white border border-emerald-200/80 rounded-lg p-3 flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                              Improved
                            </span>
                            <p className="text-sm font-medium text-slate-900 mt-0.5">
                              {b.improved}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyText(b.improved, "Bullet")}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 shrink-0 cursor-pointer"
                            title="Copy bullet"
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 italic">
                          Why: {b.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "cover-letter" && (
            <motion.div
              key="cover-letter"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Tailored AI Cover Letter
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Generated directly from your resume and this job description.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="professional">Professional Tone</option>
                    <option value="enthusiastic">Enthusiastic Tone</option>
                    <option value="concise">Concise &amp; Direct</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => coverLetterMutation.mutate()}
                    disabled={coverLetterMutation.isPending}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-indigo-600 px-4 py-2 rounded-xl hover:bg-indigo-700 disabled:opacity-50 cursor-pointer shadow-xs"
                  >
                    <Sparkles size={14} />
                    {coverLetterMutation.isPending
                      ? "Drafting..."
                      : coverLetterMutation.data
                        ? "Regenerate"
                        : "Generate Letter"}
                  </button>
                </div>
              </div>

              {coverLetterMutation.data && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-indigo-50/70 border border-indigo-200/70 px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                        Email Subject
                      </span>
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {coverLetterMutation.data.subject}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          coverLetterMutation.data.coverLetter,
                          "Cover letter",
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 shrink-0 cursor-pointer"
                    >
                      <Copy size={13} /> Copy Letter
                    </button>
                  </div>

                  <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-5 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {coverLetterMutation.data.coverLetter}
                  </div>

                  {coverLetterMutation.data.highlights?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {coverLetterMutation.data.highlights.map((h, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70 px-3 py-1 rounded-full"
                        >
                          <CheckCircle2 size={12} /> {h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "interview" && (
            <motion.div
              key="interview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    AI Mock Interview Prep
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Role-specific questions targeting your experience and resume
                    gaps. Write an answer to get AI scoring.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => interviewMutation.mutate()}
                  disabled={interviewMutation.isPending}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-indigo-600 px-4 py-2 rounded-xl hover:bg-indigo-700 disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  <Sparkles size={14} />
                  {interviewMutation.isPending
                    ? "Preparing questions..."
                    : interviewMutation.data
                      ? "New Question Set"
                      : "Start Mock Prep"}
                </button>
              </div>

              {interviewMutation.data && (
                <div className="space-y-3">
                  {interviewMutation.data.questions.map((q, idx) => {
                    const isOpen = expandedQuestion === idx;
                    const evalRes = evaluations[idx];
                    return (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200/80 overflow-hidden bg-white"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedQuestion(isOpen ? null : idx)
                          }
                          className="w-full px-4 py-3.5 flex items-start justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-bold text-indigo-600">
                                Q{idx + 1}
                              </span>
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                {q.focusArea}
                              </span>
                              <span
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                  q.difficulty === "Hard"
                                    ? "bg-rose-50 text-rose-700"
                                    : q.difficulty === "Medium"
                                      ? "bg-amber-50 text-amber-700"
                                      : "bg-emerald-50 text-emerald-700"
                                }`}
                              >
                                {q.difficulty}
                              </span>
                              {evalRes && (
                                <ScoreBadge score={evalRes.score} size="sm" />
                              )}
                            </div>
                            <p className="text-sm font-semibold text-slate-900">
                              {q.question}
                            </p>
                          </div>
                          <ChevronDown
                            size={16}
                            className={`text-slate-400 shrink-0 mt-1 transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/50 space-y-3">
                            <div>
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                Key Talking Points
                              </p>
                              <ul className="space-y-1">
                                {q.samplePoints.map((pt, pIdx) => (
                                  <li
                                    key={pIdx}
                                    className="text-xs text-slate-600 flex items-start gap-1.5"
                                  >
                                    <span className="text-indigo-500">•</span>
                                    {pt}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                                Your Practice Answer
                              </label>
                              <textarea
                                rows={3}
                                value={practiceAnswers[idx] ?? ""}
                                onChange={(e) =>
                                  setPracticeAnswers((prev) => ({
                                    ...prev,
                                    [idx]: e.target.value,
                                  }))
                                }
                                placeholder="Type how you would answer this in an interview..."
                                className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                              />
                              <div className="mt-2 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleEvaluate(idx, q.question)
                                  }
                                  disabled={evaluatingIndex === idx}
                                  className="inline-flex items-center gap-1.5 bg-slate-900 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                                >
                                  <Send size={12} />
                                  {evaluatingIndex === idx
                                    ? "Evaluating..."
                                    : "Evaluate Answer"}
                                </button>
                              </div>
                            </div>

                            {evalRes && (
                              <div className="rounded-xl bg-white border border-indigo-200/80 p-3.5 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-indigo-700">
                                    AI Feedback
                                  </span>
                                  <ScoreBadge score={evalRes.score} size="sm" />
                                </div>
                                <p className="text-xs text-slate-700 leading-relaxed">
                                  {evalRes.feedback}
                                </p>
                                <div className="pt-2 border-t border-slate-100">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                    Stronger Example Answer
                                  </span>
                                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                    {evalRes.improvedAnswer}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
