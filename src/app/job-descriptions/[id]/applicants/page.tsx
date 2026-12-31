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
} from "lucide-react";
import {
  getApplicationsForJD,
  updateApplicationStatus,
  updateApplicationNotes,
  matchApplication,
} from "@/lib/api/applications";
import { generateInterviewPrep, getMatchById } from "@/lib/api/match";
import type {
  Application,
  ApplicationStatus,
  InterviewPrepResult,
  MatchResult,
} from "@/types";
import { ScoreBadge, ScoreRing } from "@/components/ui/ScoreRing";
import { ModalShell } from "@/components/ui/ModalShell";
import {
  BackLink,
  EmptyState,
  SkeletonList,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";
import { Pagination } from "@/components/ui/Pagination";

const LIST_PAGE_SIZE = 10;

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

export default function ApplicantsPage() {
  const params = useParams<{ id: string }>();
  const jobDescriptionId = params.id;
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<"board" | "list">("board");
  const [searchQuery, setSearchQuery] = useState("");
  const [listPage, setListPage] = useState(1);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<ApplicationStatus | null>(
    null,
  );

  const [notesTarget, setNotesTarget] = useState<Application | null>(null);
  const [notesDraft, setNotesDraft] = useState("");

  const [prepTarget, setPrepTarget] = useState<Application | null>(null);
  const [prepData, setPrepData] = useState<InterviewPrepResult | null>(null);

  const [matchTargetAppId, setMatchTargetAppId] = useState<string | null>(null);
  const [matchData, setMatchData] = useState<MatchResult | null>(null);
  const [matchCache, setMatchCache] = useState<Record<string, MatchResult>>({});
  const [matchingAppId, setMatchingAppId] = useState<string | null>(null);
  const [loadingMatchId, setLoadingMatchId] = useState<string | null>(null);

  const { data: applications, isLoading } = useQuery({
    queryKey: ["applications", "jd", jobDescriptionId],
    queryFn: () => getApplicationsForJD(jobDescriptionId),
    enabled: !!jobDescriptionId,
  });

  const filteredApplications = useMemo(() => {
    const list = applications ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (app) =>
        (app.candidateName ?? "").toLowerCase().includes(q) ||
        (app.resumeFilename ?? "").toLowerCase().includes(q),
    );
  }, [applications, searchQuery]);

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

  const getEffectiveScore = (app: Application) =>
    matchCache[app.id]?.score ?? app.matchScore;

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
            Match resumes with AI, review fit breakdown, add notes, and move
            candidates across stages
          </p>
        </div>

        {/* View Switcher */}
        <div className="inline-flex items-center bg-white border border-slate-200/80 p-1 rounded-xl self-start sm:self-auto shadow-xs">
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

      {/* Summary Stats & Search Toolbar */}
      {!isLoading && applications && applications.length > 0 && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 flex-1">
            {[
              {
                label: "Applicants",
                value: stats.total,
                accent: "text-slate-900",
                dot: "bg-slate-400",
              },
              {
                label:
                  stats.avgScore !== null ? `Avg Fit (${stats.matchedCount})` : "Matched",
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

          <div className="relative w-full lg:w-64 shrink-0">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setListPage(1);
              }}
              placeholder="Search candidate or PDF..."
              className="w-full border border-slate-200 rounded-xl pl-9 pr-8 py-2.5 text-xs font-medium text-slate-900 bg-white shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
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
        </div>
      )}

      {isLoading && <SkeletonList count={3} />}

      {!isLoading && applications?.length === 0 && (
        <EmptyState
          icon={Users}
          title="No applicants yet"
          description="Candidates who apply to this role will appear here with their match score and resume."
        />
      )}

      {!isLoading &&
        applications &&
        applications.length > 0 &&
        filteredApplications.length === 0 && (
          <EmptyState
            icon={Search}
            title="No matching candidates"
            description="Try a different candidate name or resume filename."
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
                  className={`w-[258px] shrink-0 xl:flex-1 xl:w-auto xl:min-w-[218px] rounded-2xl border p-2.5 min-h-[380px] transition-colors ${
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
                            {/* Candidate Info */}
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
                                <Link
                                  href={`/resumes/${app.resumeId}`}
                                  className="inline-flex items-center gap-1 text-[11px] font-mono text-indigo-600 hover:underline max-w-full mt-1"
                                  title={app.resumeFilename}
                                >
                                  <FileText size={11} className="shrink-0" />
                                  <span className="truncate">
                                    {app.resumeFilename}
                                  </span>
                                </Link>
                              </div>
                            </div>

                            {app.recruiterNotes && (
                              <p className="text-[11px] text-slate-600 bg-amber-50/80 border border-amber-200/70 rounded-lg px-2.5 py-1.5 line-clamp-2 leading-relaxed">
                                {app.recruiterNotes}
                              </p>
                            )}

                            {/* AI Resume Match Action */}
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
                                  View {score}% Breakdown
                                </>
                              ) : (
                                <>
                                  <ScanSearch size={13} />
                                  Match Resume
                                </>
                              )}
                            </button>

                            {/* Secondary Actions Row */}
                            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => openNotesModal(app)}
                                className="inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-indigo-700 px-2 py-1.5 rounded-lg border border-slate-200/80 hover:bg-slate-50 transition-colors cursor-pointer"
                                title="Recruiter notes"
                              >
                                <StickyNote size={12} />
                                Note
                              </button>
                              <button
                                type="button"
                                onClick={() => openPrepModal(app)}
                                className="inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 px-2 py-1.5 rounded-lg border border-indigo-200/70 bg-indigo-50/50 hover:bg-indigo-50 transition-colors cursor-pointer"
                                title="AI screening questions"
                              >
                                <Sparkles size={12} />
                                Questions
                              </button>
                            </div>

                            {/* Full-width Stage Dropdown (never overflows!) */}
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
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-200/80 transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                          {(app.candidateName ?? "C").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-slate-900 truncate">
                              {app.candidateName}
                            </h3>
                            {hasMatch && (
                              <ScoreBadge
                                score={score}
                                suffix="% match"
                                size="sm"
                              />
                            )}
                          </div>
                          <Link
                            href={`/resumes/${app.resumeId}`}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline mt-0.5 font-mono"
                          >
                            <FileText size={12} />
                            {app.resumeFilename}
                          </Link>
                          <p className="flex items-center gap-1 text-xs text-slate-400 mt-1.5">
                            <Calendar size={11} />
                            Applied on{" "}
                            {new Date(app.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </p>
                          {app.recruiterNotes && (
                            <p className="text-xs text-slate-600 bg-amber-50/70 border border-amber-200/60 rounded-lg px-3 py-2 mt-2">
                              <span className="font-semibold text-amber-800">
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
                              View Match
                            </>
                          ) : (
                            <>
                              <ScanSearch size={13} />
                              Match Resume
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openNotesModal(app)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
                        >
                          <StickyNote size={12} />
                          Notes
                        </button>

                        <button
                          type="button"
                          onClick={() => openPrepModal(app)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-100/70 cursor-pointer"
                        >
                          <Sparkles size={12} />
                          Questions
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

      {/* Match Breakdown Modal (Check score & update status right here!) */}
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
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  AI Resume Match Breakdown
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5 truncate">
                  {activeMatchApp.candidateName}
                </h3>
                <Link
                  href={`/resumes/${activeMatchApp.resumeId}`}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-indigo-600 hover:underline mt-1"
                >
                  <FileText size={12} />
                  {activeMatchApp.resumeFilename}
                </Link>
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

            {/* Direct Status Update Bar */}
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
    </div>
  );
}
