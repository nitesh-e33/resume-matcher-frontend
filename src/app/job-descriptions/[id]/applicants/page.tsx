"use client";

import { useState } from "react";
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
} from "lucide-react";
import {
  getApplicationsForJD,
  updateApplicationStatus,
  updateApplicationNotes,
} from "@/lib/api/applications";
import { generateInterviewPrep } from "@/lib/api/match";
import type { Application, ApplicationStatus, InterviewPrepResult } from "@/types";
import { ScoreBadge } from "@/components/ui/ScoreRing";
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

const statusOptions: { value: ApplicationStatus; label: string; dot: string }[] = [
  { value: "applied", label: "Applied", dot: "bg-indigo-500" },
  { value: "shortlisted", label: "Shortlisted", dot: "bg-violet-500" },
  { value: "interview", label: "Interview", dot: "bg-amber-500" },
  { value: "hired", label: "Hired", dot: "bg-emerald-500" },
  { value: "rejected", label: "Rejected", dot: "bg-rose-500" },
];

const statusStyles: Record<ApplicationStatus, string> = {
  applied: "bg-indigo-50 text-indigo-700 border-indigo-200",
  shortlisted: "bg-violet-50 text-violet-700 border-violet-200",
  interview: "bg-amber-50 text-amber-700 border-amber-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
  hired: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function ApplicantsPage() {
  const params = useParams<{ id: string }>();
  const jobDescriptionId = params.id;
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<"board" | "list">("board");
  const [listPage, setListPage] = useState(1);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<ApplicationStatus | null>(null);

  const [notesTarget, setNotesTarget] = useState<Application | null>(null);
  const [notesDraft, setNotesDraft] = useState("");

  const [prepTarget, setPrepTarget] = useState<Application | null>(null);
  const [prepData, setPrepData] = useState<InterviewPrepResult | null>(null);

  const { data: applications, isLoading } = useQuery({
    queryKey: ["applications", "jd", jobDescriptionId],
    queryFn: () => getApplicationsForJD(jobDescriptionId),
    enabled: !!jobDescriptionId,
  });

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
    Math.ceil((applications?.length ?? 0) / LIST_PAGE_SIZE),
  );
  const safeListPage = Math.min(listPage, listTotalPages);
  const paginatedListApps = (applications ?? []).slice(
    (safeListPage - 1) * LIST_PAGE_SIZE,
    safeListPage * LIST_PAGE_SIZE,
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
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
            Drag candidates across stages, add private notes, or generate
            screening questions
          </p>
        </div>

        {/* View Switcher */}
        <div className="inline-flex items-center bg-white border border-slate-200/80 p-1 rounded-xl self-start sm:self-auto">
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
                  active ? "text-indigo-700" : "text-slate-500 hover:text-slate-900"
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

      {isLoading && <SkeletonList count={3} />}

      {!isLoading && applications?.length === 0 && (
        <EmptyState
          icon={Users}
          title="No applicants yet"
          description="Candidates who apply to this role will appear here with their match score and resume."
        />
      )}

      {/* Kanban Board View */}
      {!isLoading && applications && applications.length > 0 && viewMode === "board" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
          {statusOptions.map((col) => {
            const colApps = applications.filter((a) => a.status === col.value);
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
                className={`rounded-2xl border p-3 min-h-[340px] transition-colors ${
                  isOver
                    ? "bg-indigo-50/70 border-indigo-300"
                    : "bg-slate-100/70 border-slate-200/80"
                }`}
              >
                <div className="flex items-center justify-between px-1.5 pb-3 mb-2 border-b border-slate-200/70">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
                    <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                    {col.label}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200/70 tabular-nums">
                    {colApps.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colApps.map((app) => (
                    <div
                      key={app.id}
                      draggable
                      onDragStart={() => setDraggedId(app.id)}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverCol(null);
                      }}
                      className={`bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs cursor-grab active:cursor-grabbing hover:border-indigo-200 transition-all space-y-2.5 ${
                        draggedId === app.id ? "opacity-50 scale-95" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {app.candidateName}
                          </p>
                          <Link
                            href={`/resumes/${app.resumeId}`}
                            className="inline-flex items-center gap-1 text-[11px] font-mono text-indigo-600 hover:underline truncate max-w-full mt-0.5"
                          >
                            <FileText size={11} className="shrink-0" />
                            <span className="truncate">{app.resumeFilename}</span>
                          </Link>
                        </div>
                        {app.matchScore !== undefined && (
                          <ScoreBadge score={app.matchScore} size="sm" />
                        )}
                      </div>

                      {app.recruiterNotes && (
                        <p className="text-[11px] text-slate-600 bg-amber-50/70 border border-amber-200/60 rounded-lg px-2.5 py-1.5 line-clamp-2">
                          {app.recruiterNotes}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-100">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openNotesModal(app)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-indigo-700 px-2 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                            title="Recruiter notes"
                          >
                            <StickyNote size={12} />
                            Note
                          </button>
                          <button
                            type="button"
                            onClick={() => openPrepModal(app)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 px-2 py-1 rounded-lg hover:bg-indigo-50 cursor-pointer"
                            title="AI screening questions"
                          >
                            <Sparkles size={12} />
                            Questions
                          </button>
                        </div>

                        <select
                          value={app.status}
                          onChange={(e) =>
                            statusMutation.mutate({
                              id: app.id,
                              status: e.target.value as ApplicationStatus,
                            })
                          }
                          disabled={statusMutation.isPending}
                          className="text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-1 focus:outline-none cursor-pointer"
                        >
                          {statusOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {!isLoading && applications && applications.length > 0 && viewMode === "list" && (
        <div className="space-y-4">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid gap-3.5"
        >
          {paginatedListApps.map((app) => (
            <motion.div
              key={app.id}
              variants={fadeUpItem}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-200/80 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                    {(app.candidateName ?? "C").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">
                      {app.candidateName}
                    </h3>
                    <Link
                      href={`/resumes/${app.resumeId}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline mt-0.5 font-mono"
                    >
                      <FileText size={12} />
                      {app.resumeFilename}
                    </Link>
                    <p className="inline-flex items-center gap-1 text-xs text-slate-400 mt-1.5 block">
                      <Calendar size={11} />
                      Applied on{" "}
                      {new Date(app.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    {app.recruiterNotes && (
                      <p className="text-xs text-slate-600 bg-amber-50/70 border border-amber-200/60 rounded-lg px-3 py-2 mt-2">
                        <span className="font-semibold text-amber-800">Note:</span>{" "}
                        {app.recruiterNotes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center sm:flex-col sm:items-end gap-2 shrink-0">
                  {app.matchScore !== undefined && (
                    <ScoreBadge
                      score={app.matchScore}
                      suffix="% match"
                      size="sm"
                    />
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openNotesModal(app)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 border border-slate-200 px-2.5 py-1.5 rounded-full hover:bg-slate-50 cursor-pointer"
                    >
                      <StickyNote size={12} />
                      Notes
                    </button>
                    <button
                      type="button"
                      onClick={() => openPrepModal(app)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 rounded-full hover:bg-indigo-100/70 cursor-pointer"
                    >
                      <Sparkles size={12} />
                      Screening Qs
                    </button>
                    <select
                      value={app.status}
                      onChange={(e) =>
                        statusMutation.mutate({
                          id: app.id,
                          status: e.target.value as ApplicationStatus,
                        })
                      }
                      disabled={statusMutation.isPending}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer transition-colors ${statusStyles[app.status]}`}
                    >
                      {statusOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
        <Pagination
          page={safeListPage}
          totalPages={listTotalPages}
          totalItems={applications.length}
          pageSize={LIST_PAGE_SIZE}
          onPageChange={setListPage}
        />
        </div>
      )}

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
