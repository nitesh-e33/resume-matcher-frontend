"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Users,
  FileText,
  Calendar,
  CalendarClock,
  CalendarPlus,
  LayoutGrid,
  List,
  StickyNote,
  Sparkles,
  Save,
  X,
  ChevronDown,
  Search,
  Loader2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ExternalLink,
  ScanSearch,
  Target,
  Download,
  Copy,
  Video,
  Phone,
  MapPin,
  Clock,
  IndianRupee,
  Link2,
  Trash2,
  FileSpreadsheet,
  SlidersHorizontal,
  Zap,
  Star,
  Award,
  UserPlus,
} from "lucide-react";
import {
  getApplicationsForJD,
  updateApplicationStatus,
  updateApplicationNotes,
  matchApplication,
  scheduleInterview,
  cancelInterview,
  updateApplicationScorecard,
  updateApplicationOffer,
} from "@/lib/api/applications";
import { generateInterviewPrep, getMatchById } from "@/lib/api/match";
import { getResumeFileBlob } from "@/lib/api/resumes";
import {
  downloadApplicantsCsv,
  downloadInterviewIcs,
  formatInterviewMode,
  formatOfferStatus,
  formatRecommendation,
  getScorecardAverage,
} from "@/lib/calendar";
import type {
  Application,
  ApplicationStatus,
  InterviewMode,
  InterviewPrepResult,
  MatchResult,
  OfferStatus,
  ScorecardRecommendation,
} from "@/types";
import { ScoreBadge, ScoreRing } from "@/components/ui/ScoreRing";
import { ModalShell } from "@/components/ui/ModalShell";
import { AddManualCandidateModal } from "@/components/AddManualCandidateModal";
import {
  BackLink,
  EmptyState,
  SkeletonList,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";
import { Pagination } from "@/components/ui/Pagination";

const LIST_PAGE_SIZE = 10;

type ScoreFilter = "all" | "strong" | "moderate" | "unmatched";
type SortOption = "newest" | "score_desc" | "score_asc";

const statusOptions: {
  value: ApplicationStatus;
  label: string;
  dot: string;
  headerBg: string;
  colBg: string;
}[] = [
  {
    value: "applied",
    label: "Applied",
    dot: "bg-indigo-500",
    headerBg: "bg-indigo-50/70 border-indigo-100",
    colBg: "bg-slate-100/75 border-slate-200/80",
  },
  {
    value: "shortlisted",
    label: "Shortlisted",
    dot: "bg-violet-500",
    headerBg: "bg-violet-50/70 border-violet-100",
    colBg: "bg-slate-100/75 border-slate-200/80",
  },
  {
    value: "interview",
    label: "Interview",
    dot: "bg-amber-500",
    headerBg: "bg-amber-50/70 border-amber-100",
    colBg: "bg-slate-100/75 border-slate-200/80",
  },
  {
    value: "hired",
    label: "Hired",
    dot: "bg-emerald-500",
    headerBg: "bg-emerald-50/70 border-emerald-100",
    colBg: "bg-slate-100/75 border-slate-200/80",
  },
  {
    value: "rejected",
    label: "Rejected",
    dot: "bg-rose-500",
    headerBg: "bg-rose-50/70 border-rose-100",
    colBg: "bg-slate-100/75 border-slate-200/80",
  },
];

const statusStyles: Record<ApplicationStatus, string> = {
  applied:
    "bg-indigo-50 text-indigo-700 border-indigo-200 hover:border-indigo-300 focus:ring-indigo-500/20",
  shortlisted:
    "bg-violet-50 text-violet-700 border-violet-200 hover:border-violet-300 focus:ring-violet-500/20",
  interview:
    "bg-amber-50 text-amber-800 border-amber-200 hover:border-amber-300 focus:ring-amber-500/20",
  rejected:
    "bg-rose-50 text-rose-700 border-rose-200 hover:border-rose-300 focus:ring-rose-500/20",
  hired:
    "bg-emerald-50 text-emerald-700 border-emerald-200 hover:border-emerald-300 focus:ring-emerald-500/20",
};

function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    tomorrow.setHours(11, 0, 0, 0);
    const offset = tomorrow.getTimezoneOffset() * 60_000;
    return new Date(tomorrow.getTime() - offset).toISOString().slice(0, 16);
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function StatusSelect({
  value,
  onChange,
  disabled,
  fullWidth = false,
}: {
  value: ApplicationStatus;
  onChange: (next: ApplicationStatus) => void;
  disabled?: boolean;
  fullWidth?: boolean;
}) {
  return (
    <div className={`relative ${fullWidth ? "w-full" : "w-36 shrink-0"}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as ApplicationStatus)}
        disabled={disabled}
        aria-label="Update application status"
        className={`w-full appearance-none text-xs font-semibold pl-3 pr-8 py-1.5 rounded-lg border focus:outline-none focus:ring-2 cursor-pointer disabled:opacity-60 transition-colors ${statusStyles[value]}`}
      >
        {statusOptions.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-white text-slate-900 font-medium"
          >
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 opacity-70"
      />
    </div>
  );
}

function InterviewBadge({
  app,
  onClick,
}: {
  app: Application;
  onClick: () => void;
}) {
  if (!app.interviewScheduledAt) return null;
  const Icon =
    app.interviewMode === "video"
      ? Video
      : app.interviewMode === "phone"
        ? Phone
        : MapPin;

  const formatted = new Date(app.interviewScheduledAt).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-between gap-2 text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5 hover:bg-amber-100/70 transition-colors cursor-pointer text-left"
      title="Click to edit interview or view meeting link"
    >
      <span className="inline-flex items-center gap-1.5 min-w-0">
        <Icon size={12} className="text-amber-700 shrink-0" />
        <span className="truncate">{formatted}</span>
      </span>
      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 shrink-0">
        {app.interviewMode === "video" ? "Meet" : formatInterviewMode(app.interviewMode)}
      </span>
    </button>
  );
}

function ApplicantInfoChips({ app }: { app: Application }) {
  const hasAny =
    app.noticePeriod || app.expectedCtc || app.currentCtc || app.phone || app.portfolioUrl;
  if (!hasAny) return null;

  return (
    <div className="flex flex-wrap items-center gap-1">
      {app.noticePeriod && (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md">
          <Clock size={9} className="text-slate-400" />
          {app.noticePeriod}
        </span>
      )}
      {app.expectedCtc && (
        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md">
          <IndianRupee size={9} />
          Exp: {app.expectedCtc}
        </span>
      )}
      {app.phone && (
        <a
          href={`tel:${app.phone}`}
          className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200/80 px-1.5 py-0.5 rounded-md"
        >
          <Phone size={9} className="text-slate-400" />
          {app.phone}
        </a>
      )}
      {app.portfolioUrl && (
        <a
          href={app.portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 px-1.5 py-0.5 rounded-md"
        >
          <Link2 size={9} />
          Profile
        </a>
      )}
    </div>
  );
}

function StarRatingInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-b-0">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => {
          const filled = value !== null && n <= value;
          return (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              aria-label={`${label}: ${n} star`}
              className="p-0.5 cursor-pointer transition-transform hover:scale-110"
            >
              <Star
                size={18}
                className={
                  filled
                    ? "text-amber-400 fill-amber-400"
                    : "text-slate-300 hover:text-amber-300"
                }
              />
            </button>
          );
        })}
        <span className="text-xs font-bold text-slate-500 w-7 text-right tabular-nums">
          {value ? `${value}/5` : "—"}
        </span>
      </div>
    </div>
  );
}

const recBadgeStyles: Record<ScorecardRecommendation, string> = {
  strong_yes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  yes: "bg-sky-50 text-sky-700 border-sky-200",
  hold: "bg-amber-50 text-amber-800 border-amber-200",
  no: "bg-rose-50 text-rose-700 border-rose-200",
};

const offerBadgeStyles: Record<OfferStatus, string> = {
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  sent: "bg-indigo-50 text-indigo-700 border-indigo-200",
  accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  declined: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function ApplicantsPage() {
  const params = useParams<{ id: string }>();
  const jobDescriptionId = params.id;
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<"board" | "list">("board");
  const [searchQuery, setSearchQuery] = useState("");
  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [listPage, setListPage] = useState(1);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<ApplicationStatus | null>(
    null,
  );

  // Notes Modal
  const [notesTarget, setNotesTarget] = useState<Application | null>(null);
  const [notesDraft, setNotesDraft] = useState("");

  // Screening Qs Modal
  const [prepTarget, setPrepTarget] = useState<Application | null>(null);
  const [prepData, setPrepData] = useState<InterviewPrepResult | null>(null);

  // Match Breakdown Modal
  const [matchTargetAppId, setMatchTargetAppId] = useState<string | null>(null);
  const [matchData, setMatchData] = useState<MatchResult | null>(null);
  const [matchCache, setMatchCache] = useState<Record<string, MatchResult>>({});
  const [matchingAppId, setMatchingAppId] = useState<string | null>(null);
  const [loadingMatchId, setLoadingMatchId] = useState<string | null>(null);

  // Bulk match progress
  const [bulkMatching, setBulkMatching] = useState<{
    done: number;
    total: number;
  } | null>(null);

  // PDF Download state
  const [downloadingResumeId, setDownloadingResumeId] = useState<string | null>(
    null,
  );

  // Interview Scheduling Modal
  const [interviewTarget, setInterviewTarget] = useState<Application | null>(
    null,
  );
  const [interviewDateTime, setInterviewDateTime] = useState("");
  const [interviewDuration, setInterviewDuration] = useState(30);
  const [interviewMode, setInterviewMode] = useState<InterviewMode>("video");
  const [interviewLink, setInterviewLink] = useState("");
  const [interviewerName, setInterviewerName] = useState("");
  const [interviewInstructions, setInterviewInstructions] = useState("");
  const [moveToInterview, setMoveToInterview] = useState(true);

  // Scorecard Modal
  const [scorecardTarget, setScorecardTarget] = useState<Application | null>(
    null,
  );
  const [scTechnical, setScTechnical] = useState<number | null>(null);
  const [scCommunication, setScCommunication] = useState<number | null>(null);
  const [scProblemSolving, setScProblemSolving] = useState<number | null>(null);
  const [scCultureFit, setScCultureFit] = useState<number | null>(null);
  const [scRecommendation, setScRecommendation] =
    useState<ScorecardRecommendation | null>(null);
  const [scNotes, setScNotes] = useState("");

  // Offer Tracker Modal
  const [offerTarget, setOfferTarget] = useState<Application | null>(null);
  const [offerStatus, setOfferStatus] = useState<OfferStatus>("draft");
  const [offeredCtc, setOfferedCtc] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [offerNotes, setOfferNotes] = useState("");
  const [moveToHired, setMoveToHired] = useState(true);

  // Add Referral / Manual Candidate Modal
  const [showAddCandidate, setShowAddCandidate] = useState(false);

  const { data: applications, isLoading } = useQuery({
    queryKey: ["applications", "jd", jobDescriptionId],
    queryFn: () => getApplicationsForJD(jobDescriptionId),
    enabled: !!jobDescriptionId,
  });

  const getEffectiveScore = (app: Application) =>
    matchCache[app.id]?.score ?? app.matchScore;

  const unmatchedApps = useMemo(
    () =>
      (applications ?? []).filter(
        (a) => (matchCache[a.id]?.score ?? a.matchScore) === undefined,
      ),
    [applications, matchCache],
  );

  const filteredApplications = useMemo(() => {
    const list = applications ?? [];
    const q = searchQuery.trim().toLowerCase();

    const filtered = list.filter((app) => {
      if (q) {
        const hay = `${app.candidateName ?? ""} ${app.candidateEmail ?? ""} ${app.phone ?? ""} ${app.resumeFilename ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const score = matchCache[app.id]?.score ?? app.matchScore;
      if (scoreFilter === "strong" && (score === undefined || score < 75))
        return false;
      if (scoreFilter === "moderate" && (score === undefined || score < 50))
        return false;
      if (scoreFilter === "unmatched" && score !== undefined) return false;

      return true;
    });

    return [...filtered].sort((a, b) => {
      const scoreA = matchCache[a.id]?.score ?? a.matchScore;
      const scoreB = matchCache[b.id]?.score ?? b.matchScore;
      if (sortBy === "score_desc") {
        return (scoreB ?? -1) - (scoreA ?? -1);
      }
      if (sortBy === "score_asc") {
        return (scoreA ?? 999) - (scoreB ?? 999);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [applications, searchQuery, scoreFilter, sortBy, matchCache]);

  const stats = useMemo(() => {
    const list = applications ?? [];
    const scored = list
      .map((a) => matchCache[a.id]?.score ?? a.matchScore)
      .filter((s): s is number => s !== undefined);
    const avgScore =
      scored.length > 0
        ? Math.round(scored.reduce((sum, s) => sum + s, 0) / scored.length)
        : null;
    return {
      total: list.length,
      matchedCount: scored.length,
      avgScore,
      shortlisted: list.filter((a) => a.status === "shortlisted").length,
      interview: list.filter((a) => a.status === "interview").length,
      hired: list.filter((a) => a.status === "hired").length,
    };
  }, [applications, matchCache]);

  const activeMatchApp = useMemo(() => {
    if (!matchTargetAppId) return null;
    return applications?.find((a) => a.id === matchTargetAppId) ?? null;
  }, [applications, matchTargetAppId]);

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApplicationStatus }) =>
      updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "jd", jobDescriptionId],
      });
      toast.success("Status updated");
    },
    onError: () => toast.error("Failed to update status"),
  });

  const notesMutation = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes: string }) =>
      updateApplicationNotes(id, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "jd", jobDescriptionId],
      });
      toast.success("Recruiter note saved");
      setNotesTarget(null);
    },
    onError: () => toast.error("Failed to save note"),
  });

  const interviewMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof scheduleInterview>[1];
    }) => scheduleInterview(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "jd", jobDescriptionId],
      });
      toast.success("Interview scheduled & candidate notified!");
      setInterviewTarget(null);
    },
    onError: (error: unknown) => {
      const err = error as {
        response?: { data?: { message?: string | string[] } };
      };
      const raw = err?.response?.data?.message;
      toast.error(
        Array.isArray(raw) ? raw.join(", ") : (raw ?? "Failed to schedule interview"),
      );
    },
  });

  const cancelInterviewMutation = useMutation({
    mutationFn: (id: string) => cancelInterview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "jd", jobDescriptionId],
      });
      toast.success("Interview cancelled");
      setInterviewTarget(null);
    },
    onError: () => toast.error("Failed to cancel interview"),
  });

  const scorecardMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof updateApplicationScorecard>[1];
    }) => updateApplicationScorecard(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "jd", jobDescriptionId],
      });
      toast.success("Interview scorecard saved");
      setScorecardTarget(null);
    },
    onError: () => toast.error("Failed to save scorecard"),
  });

  const offerMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof updateApplicationOffer>[1];
    }) => updateApplicationOffer(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "jd", jobDescriptionId],
      });
      toast.success("Offer details updated");
      setOfferTarget(null);
    },
    onError: () => toast.error("Failed to update offer details"),
  });

  const openScorecardModal = (app: Application) => {
    setScorecardTarget(app);
    setScTechnical(app.scorecardTechnical ?? null);
    setScCommunication(app.scorecardCommunication ?? null);
    setScProblemSolving(app.scorecardProblemSolving ?? null);
    setScCultureFit(app.scorecardCultureFit ?? null);
    setScRecommendation(app.scorecardRecommendation ?? null);
    setScNotes(app.scorecardNotes ?? "");
  };

  const openOfferModal = (app: Application) => {
    setOfferTarget(app);
    setOfferStatus(app.offerStatus ?? "draft");
    setOfferedCtc(app.offeredCtc ?? "");
    setJoiningDate(app.joiningDate ?? "");
    setOfferNotes(app.offerNotes ?? "");
    setMoveToHired(app.status !== "hired");
  };

  const prepMutation = useMutation({
    mutationFn: (resumeId: string) =>
      generateInterviewPrep({ resumeId, jobDescriptionId }),
    onSuccess: (data) => setPrepData(data),
    onError: () => toast.error("Failed to generate screening questions"),
  });

  const runApplicantMatch = async (app: Application) => {
    setMatchingAppId(app.id);
    try {
      const result = await matchApplication(app.id);
      setMatchCache((prev) => ({ ...prev, [app.id]: result }));
      setMatchTargetAppId(app.id);
      setMatchData(result);
      queryClient.invalidateQueries({
        queryKey: ["applications", "jd", jobDescriptionId],
      });
      toast.success(`Match complete: ${result.score}% fit`);
    } catch {
      toast.error("Failed to run AI match for this applicant");
    } finally {
      setMatchingAppId(null);
    }
  };

  const handleMatchAllUnmatched = async () => {
    if (unmatchedApps.length === 0 || bulkMatching) return;
    setBulkMatching({ done: 0, total: unmatchedApps.length });
    let successCount = 0;

    for (let i = 0; i < unmatchedApps.length; i++) {
      const app = unmatchedApps[i];
      try {
        const result = await matchApplication(app.id);
        setMatchCache((prev) => ({ ...prev, [app.id]: result }));
        successCount += 1;
      } catch {
        toast.error(`Failed to match ${app.candidateName ?? "candidate"}`);
      }
      setBulkMatching({ done: i + 1, total: unmatchedApps.length });
    }

    setBulkMatching(null);
    queryClient.invalidateQueries({
      queryKey: ["applications", "jd", jobDescriptionId],
    });
    if (successCount > 0) {
      toast.success(
        `Matched ${successCount} of ${unmatchedApps.length} applicant${unmatchedApps.length > 1 ? "s" : ""}`,
      );
    }
  };

  const openMatchModal = async (app: Application) => {
    const cached = matchCache[app.id];
    if (cached) {
      setMatchTargetAppId(app.id);
      setMatchData(cached);
      return;
    }
    if (app.matchResultId) {
      setMatchTargetAppId(app.id);
      setMatchData(null);
      setLoadingMatchId(app.matchResultId);
      try {
        const result = await getMatchById(app.matchResultId);
        setMatchCache((prev) => ({ ...prev, [app.id]: result }));
        setMatchData(result);
      } catch {
        toast.error("Could not load match report. Running a fresh match.");
        setLoadingMatchId(null);
        void runApplicantMatch(app);
        return;
      } finally {
        setLoadingMatchId(null);
      }
      return;
    }
    void runApplicantMatch(app);
  };

  const openInterviewModal = (app: Application) => {
    setInterviewTarget(app);
    setInterviewDateTime(toDatetimeLocalValue(app.interviewScheduledAt));
    setInterviewDuration(app.interviewDurationMinutes ?? 30);
    setInterviewMode(app.interviewMode ?? "video");
    setInterviewLink(app.interviewMeetingLink ?? "");
    setInterviewerName(app.interviewerName ?? "");
    setInterviewInstructions(app.interviewInstructions ?? "");
    setMoveToInterview(
      app.status === "applied" || app.status === "shortlisted",
    );
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewTarget || !interviewDateTime) return;

    const trimmedLink = interviewLink.trim();
    if (trimmedLink && !/^https?:\/\//i.test(trimmedLink)) {
      toast.error("Meeting link must start with https://");
      return;
    }

    const isoDate = new Date(interviewDateTime).toISOString();
    interviewMutation.mutate({
      id: interviewTarget.id,
      payload: {
        scheduledAt: isoDate,
        durationMinutes: interviewDuration,
        mode: interviewMode,
        ...(trimmedLink ? { meetingLink: trimmedLink } : {}),
        ...(interviewerName.trim()
          ? { interviewerName: interviewerName.trim() }
          : {}),
        ...(interviewInstructions.trim()
          ? { instructions: interviewInstructions.trim() }
          : {}),
        moveToInterviewStage: moveToInterview,
      },
    });
  };

  const handleDownloadPdf = async (app: Application) => {
    if (!app.resumeId) return;
    setDownloadingResumeId(app.resumeId);
    try {
      const blob = await getResumeFileBlob(app.resumeId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = app.resumeFilename || "resume.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Could not download resume PDF");
    } finally {
      setDownloadingResumeId(null);
    }
  };

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      toast.success(`Copied ${email}`);
    } catch {
      toast.error("Could not copy email");
    }
  };

  const handleExportCsv = () => {
    if (filteredApplications.length === 0) {
      toast.error("No applicants to export");
      return;
    }
    const merged = filteredApplications.map((app) => ({
      ...app,
      matchScore: matchCache[app.id]?.score ?? app.matchScore,
    }));
    const roleSlug = (applications?.[0]?.jobDescriptionTitle ?? "applicants")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    downloadApplicantsCsv(merged, roleSlug || "applicants");
    toast.success(`Exported ${merged.length} applicant${merged.length > 1 ? "s" : ""} to CSV`);
  };

  const openNotesModal = (app: Application) => {
    setNotesTarget(app);
    setNotesDraft(app.recruiterNotes ?? "");
  };

  const openPrepModal = (app: Application) => {
    if (!app.resumeId) return;
    setPrepTarget(app);
    setPrepData(null);
    prepMutation.mutate(app.resumeId);
  };

  const handleDropOnColumn = (targetStatus: ApplicationStatus) => {
    setDragOverCol(null);
    if (!draggedId) return;
    const current = applications?.find((a) => a.id === draggedId);
    setDraggedId(null);
    if (!current || current.status === targetStatus) return;
    statusMutation.mutate({ id: current.id, status: targetStatus });
  };

  const listTotalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / LIST_PAGE_SIZE),
  );
  const safeListPage = Math.min(listPage, listTotalPages);
  const paginatedListApps = filteredApplications.slice(
    (safeListPage - 1) * LIST_PAGE_SIZE,
    safeListPage * LIST_PAGE_SIZE,
  );

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <BackLink
            href={`/job-descriptions/${jobDescriptionId}`}
            label="Back to Job Description"
          />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Applicants Pipeline
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Match resumes with AI, schedule interviews with meeting links, and
            export shortlisted candidates
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowAddCandidate(true)}
            className="inline-flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer"
          >
            <UserPlus size={14} />
            Add Candidate
          </button>

          {/* View Switcher */}
          <div className="inline-flex items-center bg-white border border-slate-200/80 p-1 rounded-xl shadow-xs">
          {(
            [
              { id: "board", label: "Kanban Board", icon: LayoutGrid },
              { id: "list", label: "List View", icon: List },
            ] as const
          ).map((v) => {
            const Icon = v.icon;
            const active = viewMode === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewMode(v.id)}
                className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "text-indigo-700"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="applicants-view-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-indigo-50 border border-indigo-200/70 rounded-lg"
                  />
                )}
                <Icon size={14} className="relative z-10" />
                <span className="relative z-10">{v.label}</span>
              </button>
            );
          })}
        </div>
        </div>
      </div>

      {/* Summary Stats */}
      {!isLoading && applications && applications.length > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              {
                label: "Applicants",
                value: stats.total,
                accent: "text-slate-900",
                dot: "bg-slate-400",
              },
              {
                label:
                  stats.avgScore !== null
                    ? `Avg Fit (${stats.matchedCount}/${stats.total})`
                    : "Matched",
                value:
                  stats.avgScore !== null
                    ? `${stats.avgScore}%`
                    : `${stats.matchedCount}/${stats.total}`,
                accent: "text-indigo-700",
                dot: "bg-indigo-500",
              },
              {
                label: "Shortlisted",
                value: stats.shortlisted,
                accent: "text-violet-700",
                dot: "bg-violet-500",
              },
              {
                label: "Interview",
                value: stats.interview,
                accent: "text-amber-700",
                dot: "bg-amber-500",
              },
              {
                label: "Hired",
                value: stats.hired,
                accent: "text-emerald-700",
                dot: "bg-emerald-500",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-2.5 shadow-xs"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                <p
                  className={`text-lg font-bold tabular-nums mt-0.5 leading-tight ${item.accent}`}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Power Tools Bar */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-3 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setListPage(1);
                  }}
                  placeholder="Search name, email, phone, PDF..."
                  className="w-full border border-slate-200 rounded-xl pl-9 pr-7 py-2 text-xs font-medium text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setListPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Score Filter Pills */}
              <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl overflow-x-auto">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "strong", label: "≥ 75%" },
                    { id: "moderate", label: "≥ 50%" },
                    { id: "unmatched", label: "Unmatched" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setScoreFilter(f.id);
                      setListPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      scoreFilter === f.id
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Sort */}
              <div className="relative sm:w-40 shrink-0">
                <SlidersHorizontal
                  size={12}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort applicants"
                  className="w-full appearance-none border border-slate-200 rounded-xl pl-8 pr-7 py-2 text-xs font-semibold text-slate-700 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="score_desc">Highest Fit</option>
                  <option value="score_asc">Lowest Fit</option>
                </select>
                <ChevronDown
                  size={13}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>

            {/* Bulk Actions */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {unmatchedApps.length > 0 && (
                <button
                  type="button"
                  onClick={handleMatchAllUnmatched}
                  disabled={!!bulkMatching}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
                >
                  {bulkMatching ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      Matching {bulkMatching.done}/{bulkMatching.total}...
                    </>
                  ) : (
                    <>
                      <Zap size={13} />
                      Match All ({unmatchedApps.length})
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <FileSpreadsheet size={13} className="text-emerald-600" />
                Export CSV
              </button>
            </div>
          </div>
        </>
      )}

      {isLoading && <SkeletonList count={3} />}

      {!isLoading && applications?.length === 0 && (
        <div className="space-y-4">
          <EmptyState
            icon={Users}
            title="No applicants yet"
            description="Candidates who apply to this role will appear here — or add a referral / sourced candidate directly."
          />
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowAddCandidate(true)}
              className="inline-flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <UserPlus size={15} />
              Add Referral / Sourced Candidate
            </button>
          </div>
        </div>
      )}

      {!isLoading &&
        applications &&
        applications.length > 0 &&
        filteredApplications.length === 0 && (
          <EmptyState
            icon={Search}
            title="No matching candidates"
            description="Try clearing your search or changing the fit score filter."
          />
        )}

      {/* Kanban Board View */}
      {!isLoading &&
        applications &&
        applications.length > 0 &&
        filteredApplications.length > 0 &&
        viewMode === "board" && (
          <div className="flex gap-3.5 overflow-x-auto pb-3 items-start -mx-1 px-1">
            {statusOptions.map((col) => {
              const colApps = filteredApplications.filter(
                (a) => a.status === col.value,
              );
              const isOver = dragOverCol === col.value;
              return (
                <div
                  key={col.value}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverCol(col.value);
                  }}
                  onDragLeave={() => setDragOverCol(null)}
                  onDrop={() => handleDropOnColumn(col.value)}
                  className={`w-[272px] shrink-0 xl:flex-1 xl:w-auto xl:min-w-[232px] rounded-2xl border p-2.5 min-h-[400px] transition-colors ${
                    isOver ? "bg-indigo-50/75 border-indigo-300" : col.colBg
                  }`}
                >
                  {/* Column Header */}
                  <div
                    className={`flex items-center justify-between px-2.5 py-2 mb-2.5 rounded-xl border ${col.headerBg}`}
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
                      <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                      {col.label}
                    </span>
                    <span className="text-[11px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded-full border border-slate-200/80 tabular-nums">
                      {colApps.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div className="space-y-2.5">
                    {colApps.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300/70 py-8 px-3 text-center">
                        <p className="text-[11px] font-medium text-slate-400">
                          Drop candidate here
                        </p>
                      </div>
                    ) : (
                      colApps.map((app) => {
                        const score = getEffectiveScore(app);
                        const isMatchingThis = matchingAppId === app.id;
                        const hasMatch = score !== undefined;

                        return (
                          <div
                            key={app.id}
                            draggable
                            onDragStart={() => setDraggedId(app.id)}
                            onDragEnd={() => {
                              setDraggedId(null);
                              setDragOverCol(null);
                            }}
                            className={`bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs cursor-grab active:cursor-grabbing hover:border-indigo-300 hover:shadow-sm transition-all space-y-2.5 ${
                              draggedId === app.id
                                ? "opacity-50 scale-[0.98]"
                                : ""
                            }`}
                          >
                            {/* Candidate Header */}
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                                {(app.candidateName ?? "C")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-1.5">
                                  <p className="text-sm font-semibold text-slate-900 truncate leading-tight">
                                    {app.candidateName}
                                  </p>
                                  {hasMatch && (
                                    <ScoreBadge score={score} size="sm" />
                                  )}
                                </div>
                                {app.applicationSource &&
                                  app.applicationSource !== "portal" && (
                                    <span className="inline-flex items-center text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/80 mt-0.5">
                                      {app.applicationSource === "referral"
                                        ? "Referral"
                                        : "HR Added"}
                                    </span>
                                  )}
                                {app.candidateEmail && (
                                  <div className="flex items-center gap-1 mt-0.5 min-w-0">
                                    <span className="text-[10px] text-slate-500 truncate">
                                      {app.candidateEmail}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopyEmail(app.candidateEmail!)
                                      }
                                      className="text-slate-400 hover:text-indigo-600 shrink-0 cursor-pointer"
                                      title="Copy email"
                                    >
                                      <Copy size={10} />
                                    </button>
                                  </div>
                                )}
                                <div className="flex items-center gap-1.5 mt-1 min-w-0">
                                  <Link
                                    href={`/resumes/${app.resumeId}`}
                                    className="inline-flex items-center gap-1 text-[11px] font-mono text-indigo-600 hover:underline min-w-0 truncate"
                                    title={app.resumeFilename}
                                  >
                                    <FileText size={11} className="shrink-0" />
                                    <span className="truncate">
                                      {app.resumeFilename}
                                    </span>
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => handleDownloadPdf(app)}
                                    disabled={
                                      downloadingResumeId === app.resumeId
                                    }
                                    className="p-0.5 text-slate-400 hover:text-indigo-600 shrink-0 cursor-pointer disabled:opacity-50"
                                    title="Download Resume PDF"
                                  >
                                    {downloadingResumeId === app.resumeId ? (
                                      <Loader2
                                        size={11}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <Download size={11} />
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* HR Screening Chips */}
                            <ApplicantInfoChips app={app} />

                          {(getScorecardAverage(app) !== null ||
                            app.scorecardRecommendation ||
                            app.offerStatus) && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {(getScorecardAverage(app) !== null ||
                                app.scorecardRecommendation) && (
                                <button
                                  type="button"
                                  onClick={() => openScorecardModal(app)}
                                  className={`inline-flex items-center gap-1 text-[11px] font-semibold border rounded-md px-2 py-0.5 cursor-pointer ${
                                    app.scorecardRecommendation
                                      ? recBadgeStyles[
                                          app.scorecardRecommendation
                                        ]
                                      : "bg-amber-50 text-amber-800 border-amber-200"
                                  }`}
                                >
                                  <Star size={11} className="fill-current" />
                                  {getScorecardAverage(app) ?? "Rated"}
                                  {app.scorecardRecommendation
                                    ? ` · ${formatRecommendation(app.scorecardRecommendation)}`
                                    : ""}
                                </button>
                              )}
                              {app.offerStatus && (
                                <button
                                  type="button"
                                  onClick={() => openOfferModal(app)}
                                  className={`inline-flex items-center gap-1 text-[11px] font-semibold border rounded-md px-2 py-0.5 cursor-pointer ${offerBadgeStyles[app.offerStatus]}`}
                                >
                                  <Award size={11} />
                                  {formatOfferStatus(app.offerStatus)}
                                  {app.offeredCtc ? ` · ${app.offeredCtc}` : ""}
                                  {app.joiningDate
                                    ? ` · DOJ ${app.joiningDate}`
                                    : ""}
                                </button>
                              )}
                            </div>
                          )}

                            {/* Scheduled Interview Pill */}
                            <InterviewBadge
                              app={app}
                              onClick={() => openInterviewModal(app)}
                            />

                            {/* Scorecard & Offer Pills */}
                            {(getScorecardAverage(app) !== null ||
                              app.scorecardRecommendation ||
                              app.offerStatus) && (
                              <div className="flex flex-wrap items-center gap-1">
                                {(getScorecardAverage(app) !== null ||
                                  app.scorecardRecommendation) && (
                                  <button
                                    type="button"
                                    onClick={() => openScorecardModal(app)}
                                    className={`inline-flex items-center gap-1 text-[10px] font-semibold border rounded-md px-1.5 py-0.5 cursor-pointer ${
                                      app.scorecardRecommendation
                                        ? recBadgeStyles[
                                            app.scorecardRecommendation
                                          ]
                                        : "bg-amber-50 text-amber-800 border-amber-200"
                                    }`}
                                  >
                                    <Star size={10} className="fill-current" />
                                    {getScorecardAverage(app) ?? "Rated"}
                                    {app.scorecardRecommendation
                                      ? ` · ${formatRecommendation(app.scorecardRecommendation)}`
                                      : ""}
                                  </button>
                                )}
                                {app.offerStatus && (
                                  <button
                                    type="button"
                                    onClick={() => openOfferModal(app)}
                                    className={`inline-flex items-center gap-1 text-[10px] font-semibold border rounded-md px-1.5 py-0.5 cursor-pointer ${offerBadgeStyles[app.offerStatus]}`}
                                  >
                                    <Award size={10} />
                                    {formatOfferStatus(app.offerStatus)}
                                    {app.offeredCtc ? ` · ${app.offeredCtc}` : ""}
                                  </button>
                                )}
                              </div>
                            )}

                            {app.recruiterNotes && (
                              <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 line-clamp-2 leading-relaxed">
                                {app.recruiterNotes}
                              </p>
                            )}

                            {/* Primary AI Match Action */}
                            <button
                              type="button"
                              onClick={() => openMatchModal(app)}
                              disabled={isMatchingThis}
                              className={`w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-60 ${
                                hasMatch
                                  ? "bg-emerald-50/70 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70"
                                  : "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700"
                              }`}
                            >
                              {isMatchingThis ? (
                                <>
                                  <Loader2 size={13} className="animate-spin" />
                                  Matching...
                                </>
                              ) : hasMatch ? (
                                <>
                                  <Target size={13} />
                                  View {score}% Fit
                                </>
                              ) : (
                                <>
                                  <ScanSearch size={13} />
                                  Match Resume
                                </>
                              )}
                            </button>

                            {/* Secondary Actions Row */}
                            <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => openInterviewModal(app)}
                                className="inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50/70 border border-amber-200/70 hover:bg-amber-100/70 px-1.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                                title="Schedule interview & meeting link"
                              >
                                <CalendarClock size={11} />
                                {app.interviewScheduledAt ? "Meet" : "Sched."}
                              </button>
                              <button
                                type="button"
                                onClick={() => openNotesModal(app)}
                                className="inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-600 hover:text-indigo-700 px-1.5 py-1.5 rounded-lg border border-slate-200/80 hover:bg-slate-50 transition-colors cursor-pointer"
                                title="Recruiter notes"
                              >
                                <StickyNote size={11} />
                                Note
                              </button>
                              <button
                                type="button"
                                onClick={() => openPrepModal(app)}
                                className="inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-indigo-600 hover:text-indigo-700 px-1.5 py-1.5 rounded-lg border border-indigo-200/70 bg-indigo-50/50 hover:bg-indigo-50 transition-colors cursor-pointer"
                                title="AI screening questions"
                              >
                                <Sparkles size={11} />
                                Qs
                              </button>
                            </div>

                            {/* Scorecard & Offer Actions */}
                            <div className="grid grid-cols-2 gap-1">
                              <button
                                type="button"
                                onClick={() => openScorecardModal(app)}
                                className="inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-700 bg-slate-50 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-200 px-1.5 py-1.5 rounded-lg border border-slate-200/80 transition-colors cursor-pointer"
                                title="Interview scorecard & rating"
                              >
                                <Star size={11} />
                                Scorecard
                              </button>
                              <button
                                type="button"
                                onClick={() => openOfferModal(app)}
                                className="inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50/60 hover:bg-emerald-100/70 px-1.5 py-1.5 rounded-lg border border-emerald-200/70 transition-colors cursor-pointer"
                                title="Offer & joining tracker"
                              >
                                <Award size={11} />
                                Offer
                              </button>
                            </div>

                            {/* Full-width Stage Dropdown */}
                            <StatusSelect
                              fullWidth
                              value={app.status}
                              disabled={statusMutation.isPending}
                              onChange={(nextStatus) =>
                                statusMutation.mutate({
                                  id: app.id,
                                  status: nextStatus,
                                })
                              }
                            />
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      {/* List View */}
      {!isLoading &&
        applications &&
        applications.length > 0 &&
        filteredApplications.length > 0 &&
        viewMode === "list" && (
          <div className="space-y-4">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="grid gap-3.5"
            >
              {paginatedListApps.map((app) => {
                const score = getEffectiveScore(app);
                const isMatchingThis = matchingAppId === app.id;
                const hasMatch = score !== undefined;

                return (
                  <motion.div
                    key={app.id}
                    variants={fadeUpItem}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-200/80 transition-colors space-y-3"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                          {(app.candidateName ?? "C").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-slate-900 truncate">
                              {app.candidateName}
                            </h3>
                            {app.applicationSource &&
                              app.applicationSource !== "portal" && (
                                <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                  {app.applicationSource === "referral"
                                    ? "Referral"
                                    : "HR Added"}
                                </span>
                              )}
                            {hasMatch && (
                              <ScoreBadge
                                score={score}
                                suffix="% match"
                                size="sm"
                              />
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                            {app.candidateEmail && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyEmail(app.candidateEmail!)
                                }
                                className="inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer"
                                title="Click to copy email"
                              >
                                {app.candidateEmail}
                                <Copy size={11} />
                              </button>
                            )}
                            <Link
                              href={`/resumes/${app.resumeId}`}
                              className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-mono"
                            >
                              <FileText size={12} />
                              {app.resumeFilename}
                            </Link>
                            <span className="inline-flex items-center gap-1 text-slate-400">
                              <Calendar size={11} />
                              {new Date(app.createdAt).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          </div>

                          <ApplicantInfoChips app={app} />

                          {(getScorecardAverage(app) !== null ||
                            app.scorecardRecommendation ||
                            app.offerStatus) && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {(getScorecardAverage(app) !== null ||
                                app.scorecardRecommendation) && (
                                <button
                                  type="button"
                                  onClick={() => openScorecardModal(app)}
                                  className={`inline-flex items-center gap-1 text-[11px] font-semibold border rounded-md px-2 py-0.5 cursor-pointer ${
                                    app.scorecardRecommendation
                                      ? recBadgeStyles[
                                          app.scorecardRecommendation
                                        ]
                                      : "bg-amber-50 text-amber-800 border-amber-200"
                                  }`}
                                >
                                  <Star size={11} className="fill-current" />
                                  {getScorecardAverage(app) ?? "Rated"}
                                  {app.scorecardRecommendation
                                    ? ` · ${formatRecommendation(app.scorecardRecommendation)}`
                                    : ""}
                                </button>
                              )}
                              {app.offerStatus && (
                                <button
                                  type="button"
                                  onClick={() => openOfferModal(app)}
                                  className={`inline-flex items-center gap-1 text-[11px] font-semibold border rounded-md px-2 py-0.5 cursor-pointer ${offerBadgeStyles[app.offerStatus]}`}
                                >
                                  <Award size={11} />
                                  {formatOfferStatus(app.offerStatus)}
                                  {app.offeredCtc ? ` · ${app.offeredCtc}` : ""}
                                  {app.joiningDate
                                    ? ` · DOJ ${app.joiningDate}`
                                    : ""}
                                </button>
                              )}
                            </div>
                          )}

                          {app.recruiterNotes && (
                            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-1.5">
                              <span className="font-semibold text-slate-700">
                                Note:
                              </span>{" "}
                              {app.recruiterNotes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openMatchModal(app)}
                          disabled={isMatchingThis}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-60 ${
                            hasMatch
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70"
                              : "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700"
                          }`}
                        >
                          {isMatchingThis ? (
                            <>
                              <Loader2 size={13} className="animate-spin" />
                              Matching...
                            </>
                          ) : hasMatch ? (
                            <>
                              <Target size={13} />
                              View Fit
                            </>
                          ) : (
                            <>
                              <ScanSearch size={13} />
                              Match
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openInterviewModal(app)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg hover:bg-amber-100/70 cursor-pointer"
                        >
                          <CalendarClock size={12} />
                          {app.interviewScheduledAt
                            ? "Edit Interview"
                            : "Schedule"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(app)}
                          disabled={downloadingResumeId === app.resumeId}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 border border-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                          title="Download PDF"
                        >
                          {downloadingResumeId === app.resumeId ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Download size={12} />
                          )}
                          PDF
                        </button>

                        <button
                          type="button"
                          onClick={() => openNotesModal(app)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 border border-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
                        >
                          <StickyNote size={12} />
                          Notes
                        </button>

                        <button
                          type="button"
                          onClick={() => openPrepModal(app)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 rounded-lg hover:bg-indigo-100/70 cursor-pointer"
                        >
                          <Sparkles size={12} />
                          Qs
                        </button>

                        <button
                          type="button"
                          onClick={() => openScorecardModal(app)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-amber-50 hover:text-amber-800 hover:border-amber-200 cursor-pointer"
                        >
                          <Star size={12} />
                          Scorecard
                        </button>

                        <button
                          type="button"
                          onClick={() => openOfferModal(app)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg hover:bg-emerald-100/70 cursor-pointer"
                        >
                          <Award size={12} />
                          Offer
                        </button>

                        <StatusSelect
                          value={app.status}
                          disabled={statusMutation.isPending}
                          onChange={(nextStatus) =>
                            statusMutation.mutate({
                              id: app.id,
                              status: nextStatus,
                            })
                          }
                        />
                      </div>
                    </div>

                    {app.interviewScheduledAt && (
                      <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-amber-900">
                          <span className="font-bold">
                            {formatInterviewMode(app.interviewMode)}:
                          </span>
                          <span>
                            {new Date(app.interviewScheduledAt).toLocaleString(
                              "en-IN",
                              {
                                weekday: "short",
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </span>
                          {app.interviewDurationMinutes && (
                            <span className="text-amber-700">
                              ({app.interviewDurationMinutes} min)
                            </span>
                          )}
                          {app.interviewerName && (
                            <span className="text-slate-500">
                              · with {app.interviewerName}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => downloadInterviewIcs(app)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md cursor-pointer"
                          >
                            <CalendarPlus size={12} />
                            .ics
                          </button>
                          {app.interviewMeetingLink && (
                            <a
                              href={app.interviewMeetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-slate-900 hover:bg-slate-800 px-2.5 py-1 rounded-md"
                            >
                              Join
                              <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
            <Pagination
              page={safeListPage}
              totalPages={listTotalPages}
              totalItems={filteredApplications.length}
              pageSize={LIST_PAGE_SIZE}
              onPageChange={setListPage}
            />
          </div>
        )}

      {/* Schedule / Edit Interview Modal */}
      <ModalShell
        isOpen={!!interviewTarget}
        onClose={() => setInterviewTarget(null)}
        maxWidth="max-w-lg"
      >
        {interviewTarget && (
          <form onSubmit={handleScheduleSubmit} className="space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                  <CalendarClock size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {interviewTarget.interviewScheduledAt
                      ? "Update Interview"
                      : "Schedule Interview"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {interviewTarget.candidateName}
                    {interviewTarget.candidateEmail
                      ? ` · ${interviewTarget.candidateEmail}`
                      : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInterviewTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Date &amp; Time <span className="text-rose-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={interviewDateTime}
                  onChange={(e) => setInterviewDateTime(e.target.value)}
                  required
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Duration
                </label>
                <select
                  value={interviewDuration}
                  onChange={(e) => setInterviewDuration(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                  <option value={90}>90 minutes</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Interview Mode
                </label>
                <select
                  value={interviewMode}
                  onChange={(e) =>
                    setInterviewMode(e.target.value as InterviewMode)
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                >
                  <option value="video">Video Call (Meet / Zoom)</option>
                  <option value="phone">Phone Call</option>
                  <option value="in_person">In-Person</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Meeting Link{" "}
                <span className="text-slate-400 font-normal">
                  (Google Meet / Zoom / Teams)
                </span>
              </label>
              <input
                type="url"
                value={interviewLink}
                onChange={(e) => setInterviewLink(e.target.value)}
                placeholder="https://meet.google.com/abc-defg-hij"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Interviewer Name{" "}
                <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={interviewerName}
                onChange={(e) => setInterviewerName(e.target.value)}
                placeholder="e.g. Priya Sharma (Tech Lead)"
                maxLength={120}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Instructions / Agenda{" "}
                <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                rows={3}
                value={interviewInstructions}
                onChange={(e) => setInterviewInstructions(e.target.value)}
                placeholder="Share round details, coding prep notes, or office address..."
                maxLength={2000}
                className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            {(interviewTarget.status === "applied" ||
              interviewTarget.status === "shortlisted") && (
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={moveToInterview}
                  onChange={(e) => setMoveToInterview(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Automatically move candidate to <strong>Interview</strong> stage
              </label>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2">
                {interviewTarget.interviewScheduledAt && (
                  <>
                    <button
                      type="button"
                      onClick={() => downloadInterviewIcs(interviewTarget)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <CalendarPlus size={13} />
                      .ics Invite
                    </button>
                    <button
                      type="button"
                      disabled={cancelInterviewMutation.isPending}
                      onClick={() =>
                        cancelInterviewMutation.mutate(interviewTarget.id)
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 size={13} />
                      Cancel
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInterviewTarget(null)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={
                    !interviewDateTime || interviewMutation.isPending
                  }
                  className="inline-flex items-center gap-1.5 bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                >
                  <CalendarClock size={14} />
                  {interviewMutation.isPending
                    ? "Saving..."
                    : "Save Interview"}
                </button>
              </div>
            </div>
          </form>
        )}
      </ModalShell>

      {/* Match Breakdown Modal */}
      <ModalShell
        isOpen={!!activeMatchApp}
        onClose={() => {
          setMatchTargetAppId(null);
          setMatchData(null);
        }}
        maxWidth="max-w-2xl"
      >
        {activeMatchApp && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="min-w-0 space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  AI Resume Match Breakdown
                </span>
                <h3 className="text-xl font-bold text-slate-900 truncate">
                  {activeMatchApp.candidateName}
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  {activeMatchApp.candidateEmail && (
                    <span className="text-slate-500">
                      {activeMatchApp.candidateEmail}
                    </span>
                  )}
                  <Link
                    href={`/resumes/${activeMatchApp.resumeId}`}
                    className="inline-flex items-center gap-1 font-mono text-indigo-600 hover:underline"
                  >
                    <FileText size={12} />
                    {activeMatchApp.resumeFilename}
                  </Link>
                </div>
                <ApplicantInfoChips app={activeMatchApp} />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {matchData && (
                  <ScoreRing
                    score={matchData.score}
                    size={84}
                    strokeWidth={7}
                    showLabel
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMatchTargetAppId(null);
                    setMatchData(null);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer self-start"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {(loadingMatchId || matchingAppId === activeMatchApp.id) &&
              !matchData && (
                <div className="py-12 text-center space-y-2.5">
                  <Loader2
                    size={26}
                    className="text-indigo-600 mx-auto animate-spin"
                  />
                  <p className="text-sm font-medium text-slate-600">
                    {matchingAppId === activeMatchApp.id
                      ? "Analyzing resume against this Job Description..."
                      : "Loading match report..."}
                  </p>
                </div>
              )}

            {matchData && (
              <>
                <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    AI Summary
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {matchData.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[36vh] overflow-y-auto pr-0.5">
                  <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2.5 flex items-center gap-1.5">
                      <CheckCircle2 size={14} /> Strengths
                    </h4>
                    <ul className="space-y-2">
                      {matchData.strengths.map((s, i) => (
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
                      {matchData.gaps.map((g, i) => (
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
              </>
            )}

            {/* Direct Status Update + Schedule Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold text-slate-500 shrink-0">
                  Update Stage:
                </span>
                <StatusSelect
                  value={activeMatchApp.status}
                  disabled={statusMutation.isPending}
                  onChange={(nextStatus) =>
                    statusMutation.mutate({
                      id: activeMatchApp.id,
                      status: nextStatus,
                    })
                  }
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = activeMatchApp;
                    setMatchTargetAppId(null);
                    setMatchData(null);
                    openInterviewModal(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 cursor-pointer"
                >
                  <CalendarClock size={13} />
                  Schedule
                </button>
                <button
                  type="button"
                  onClick={() => runApplicantMatch(activeMatchApp)}
                  disabled={matchingAppId === activeMatchApp.id}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw
                    size={13}
                    className={
                      matchingAppId === activeMatchApp.id ? "animate-spin" : ""
                    }
                  />
                  Re-match
                </button>
                {(matchData?.id ?? activeMatchApp.matchResultId) && (
                  <Link
                    href={`/match/history/${matchData?.id ?? activeMatchApp.matchResultId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
                  >
                    Full Report
                    <ExternalLink size={12} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </ModalShell>

      {/* Recruiter Notes Modal */}
      <ModalShell
        isOpen={!!notesTarget}
        onClose={() => setNotesTarget(null)}
        maxWidth="max-w-md"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Recruiter Notes
            </h3>
            <p className="text-xs text-slate-500">
              Private evaluation notes for {notesTarget?.candidateName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNotesTarget(null)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <textarea
          rows={5}
          value={notesDraft}
          onChange={(e) => setNotesDraft(e.target.value)}
          placeholder="Add interview impressions, strengths, compensation expectations..."
          className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 mb-4"
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setNotesTarget(null)}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={notesMutation.isPending}
            onClick={() =>
              notesTarget &&
              notesMutation.mutate({ id: notesTarget.id, notes: notesDraft })
            }
            className="inline-flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
          >
            <Save size={14} />
            {notesMutation.isPending ? "Saving..." : "Save Note"}
          </button>
        </div>
      </ModalShell>

      {/* Interview Scorecard Modal */}
      <ModalShell
        isOpen={!!scorecardTarget}
        onClose={() => setScorecardTarget(null)}
        maxWidth="max-w-lg"
      >
        {scorecardTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              scorecardMutation.mutate({
                id: scorecardTarget.id,
                payload: {
                  technical: scTechnical,
                  communication: scCommunication,
                  problemSolving: scProblemSolving,
                  cultureFit: scCultureFit,
                  recommendation: scRecommendation,
                  notes: scNotes,
                },
              });
            }}
            className="space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                  <Star size={18} className="fill-amber-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Interview Scorecard
                  </h3>
                  <p className="text-xs text-slate-500">
                    Structured evaluation for {scorecardTarget.candidateName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setScorecardTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl px-4 py-1">
              <StarRatingInput
                label="Technical Skills"
                value={scTechnical}
                onChange={setScTechnical}
              />
              <StarRatingInput
                label="Communication"
                value={scCommunication}
                onChange={setScCommunication}
              />
              <StarRatingInput
                label="Problem Solving"
                value={scProblemSolving}
                onChange={setScProblemSolving}
              />
              <StarRatingInput
                label="Culture & Team Fit"
                value={scCultureFit}
                onChange={setScCultureFit}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Hiring Recommendation
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: "strong_yes", label: "Strong Yes" },
                    { id: "yes", label: "Yes" },
                    { id: "hold", label: "Hold" },
                    { id: "no", label: "No" },
                  ] as const
                ).map((rec) => {
                  const selected = scRecommendation === rec.id;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() =>
                        setScRecommendation(selected ? null : rec.id)
                      }
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        selected
                          ? recBadgeStyles[rec.id] + " ring-2 ring-offset-1 ring-slate-200"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {rec.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Evaluation Summary{" "}
                <span className="text-slate-400 font-normal">(Private)</span>
              </label>
              <textarea
                rows={3}
                value={scNotes}
                onChange={(e) => setScNotes(e.target.value)}
                placeholder="Key strengths observed, concerns, or follow-up areas..."
                maxLength={2000}
                className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setScorecardTarget(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={scorecardMutation.isPending}
                className="inline-flex items-center gap-1.5 bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                <Save size={14} />
                {scorecardMutation.isPending ? "Saving..." : "Save Scorecard"}
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      {/* Offer & Joining Tracker Modal */}
      <ModalShell
        isOpen={!!offerTarget}
        onClose={() => setOfferTarget(null)}
        maxWidth="max-w-lg"
      >
        {offerTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              offerMutation.mutate({
                id: offerTarget.id,
                payload: {
                  offerStatus,
                  offeredCtc,
                  joiningDate,
                  offerNotes,
                  moveToHiredStage: moveToHired,
                },
              });
            }}
            className="space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <Award size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Offer &amp; Joining Tracker
                  </h3>
                  <p className="text-xs text-slate-500">
                    {offerTarget.candidateName}
                    {offerTarget.expectedCtc
                      ? ` · Expected: ${offerTarget.expectedCtc}`
                      : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOfferTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Offer Status
                </label>
                <select
                  value={offerStatus}
                  onChange={(e) =>
                    setOfferStatus(e.target.value as OfferStatus)
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="draft">Draft (Internal Only)</option>
                  <option value="sent">Offer Sent (Visible to Candidate)</option>
                  <option value="accepted">Accepted</option>
                  <option value="declined">Declined</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Offered CTC
                </label>
                <input
                  type="text"
                  value={offeredCtc}
                  onChange={(e) => setOfferedCtc(e.target.value)}
                  placeholder="e.g. 12 LPA"
                  maxLength={60}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Proposed Date of Joining
              </label>
              <input
                type="date"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Offer Details / Message{" "}
                <span className="text-slate-400 font-normal">
                  (shared with candidate when status is not Draft)
                </span>
              </label>
              <textarea
                rows={3}
                value={offerNotes}
                onChange={(e) => setOfferNotes(e.target.value)}
                placeholder="Joining location, probation terms, documents to carry..."
                maxLength={2000}
                className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            {offerTarget.status !== "hired" &&
              (offerStatus === "sent" || offerStatus === "accepted") && (
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={moveToHired}
                    onChange={(e) => setMoveToHired(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  Automatically move candidate to <strong>Hired</strong> stage
                </label>
              )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setOfferTarget(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={offerMutation.isPending}
                className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                <Save size={14} />
                {offerMutation.isPending ? "Saving..." : "Save Offer"}
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      {/* AI Screening Questions Modal */}
      <ModalShell
        isOpen={!!prepTarget}
        onClose={() => setPrepTarget(null)}
        maxWidth="max-w-xl"
      >
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
              AI Interview Guide
            </span>
            <h3 className="text-base font-semibold text-slate-900">
              Tailored Questions for {prepTarget?.candidateName}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setPrepTarget(null)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto space-y-3 pr-1">
          {prepMutation.isPending && (
            <div className="py-10 text-center space-y-2">
              <Sparkles
                size={22}
                className="text-indigo-600 mx-auto animate-pulse"
              />
              <p className="text-xs font-medium text-slate-500">
                Generating screening questions from candidate&apos;s resume...
              </p>
            </div>
          )}

          {prepData?.questions.map((q, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200/80 p-3.5 bg-slate-50/60 space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-indigo-600">
                  Q{idx + 1}
                </span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                  {q.focusArea}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {q.question}
              </p>
              <ul className="space-y-0.5 pt-1">
                {q.samplePoints.map((pt, i) => (
                  <li key={i} className="text-xs text-slate-600">
                    • {pt}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </ModalShell>

      <AddManualCandidateModal
        isOpen={showAddCandidate}
        onClose={() => setShowAddCandidate(false)}
        jobDescriptionId={jobDescriptionId}
      />
    </div>
  );
}
