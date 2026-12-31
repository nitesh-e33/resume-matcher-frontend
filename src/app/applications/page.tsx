"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  ClipboardList,
  Building2,
  FileText,
  Calendar,
  CalendarPlus,
  Undo2,
  Video,
  Phone,
  MapPin,
  Clock,
  ExternalLink,
  UserCheck,
  IndianRupee,
  Award,
} from "lucide-react";
import {
  getMyApplications,
  withdrawApplication,
} from "@/lib/api/applications";
import {
  downloadInterviewIcs,
  formatInterviewMode,
  formatOfferStatus,
} from "@/lib/calendar";
import type { ApplicationStatus } from "@/types";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ScoreBadge } from "@/components/ui/ScoreRing";
import {
  EmptyState,
  SkeletonList,
  StatusBadge,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";
import { Pagination } from "@/components/ui/Pagination";

const PAGE_SIZE = 10;

const pipelineStages: ApplicationStatus[] = [
  "applied",
  "shortlisted",
  "interview",
  "hired",
];

function PipelineBar({ status }: { status: ApplicationStatus }) {
  if (status === "rejected") {
    return (
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-rose-600 font-medium">
        <span className="w-2 h-2 rounded-full bg-rose-500" />
        Application closed at review stage
      </div>
    );
  }

  const currentIdx = pipelineStages.indexOf(status);

  return (
    <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-4 gap-2">
      {pipelineStages.map((stage, idx) => {
        const completed = idx <= currentIdx;
        return (
          <div key={stage} className="space-y-1">
            <div
              className={`h-1.5 rounded-full transition-colors ${
                completed ? "bg-indigo-600" : "bg-slate-100"
              }`}
            />
            <p
              className={`text-[11px] capitalize font-medium ${
                completed ? "text-slate-700" : "text-slate-400"
              }`}
            >
              {stage}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default function MyApplicationsPage() {
  const queryClient = useQueryClient();
  const [withdrawId, setWithdrawId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const { data: applications, isLoading } = useQuery({
    queryKey: ["applications"],
    queryFn: getMyApplications,
  });

  const allApplications = applications ?? [];
  const totalPages = Math.max(1, Math.ceil(allApplications.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedApplications = allApplications.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const withdrawMutation = useMutation({
    mutationFn: withdrawApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      toast.success("Application withdrawn");
      setWithdrawId(null);
    },
    onError: () => toast.error("Failed to withdraw application"),
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          My Applications
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Track live hiring progress, upcoming interviews, and meeting links
        </p>
      </div>

      {isLoading && <SkeletonList count={3} height="h-32" />}

      {!isLoading && applications?.length === 0 && (
        <EmptyState
          icon={ClipboardList}
          title="No applications yet"
          description="Browse open roles and apply with one of your uploaded resumes."
          actionLabel="Browse Jobs"
          actionHref="/job-descriptions"
        />
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid gap-3.5"
      >
        {paginatedApplications.map((app) => {
          const ModeIcon =
            app.interviewMode === "video"
              ? Video
              : app.interviewMode === "phone"
                ? Phone
                : MapPin;

          return (
            <motion.div
              key={app.id}
              variants={fadeUpItem}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-200/80 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900 text-base">
                    {app.jobDescriptionTitle}
                  </h3>
                  {app.companyName && (
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 mt-0.5">
                      <Building2 size={12} />
                      {app.companyName}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <FileText size={12} className="text-slate-400" />
                      {app.resumeFilename}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} className="text-slate-400" />
                      {new Date(app.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  {/* Submitted HR Details Chips */}
                  {(app.noticePeriod || app.expectedCtc || app.phone) && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                      {app.noticePeriod && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                          <Clock size={10} className="text-slate-400" />
                          Notice: {app.noticePeriod}
                        </span>
                      )}
                      {app.expectedCtc && (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <IndianRupee size={10} />
                          Expected: {app.expectedCtc}
                        </span>
                      )}
                      {app.phone && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                          <Phone size={10} className="text-slate-400" />
                          {app.phone}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {app.matchScore !== undefined && (
                    <ScoreBadge
                      score={app.matchScore}
                      suffix="% fit"
                      size="sm"
                    />
                  )}
                  <StatusBadge status={app.status} />
                  {app.status !== "hired" && (
                    <button
                      type="button"
                      onClick={() => setWithdrawId(app.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 px-2.5 py-1.5 rounded-full border border-slate-200 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Withdraw application"
                    >
                      <Undo2 size={12} />
                      Withdraw
                    </button>
                  )}
                </div>
              </div>

              {/* Scheduled Interview Card */}
              {app.interviewScheduledAt && (
                <div className="mt-4 rounded-xl bg-amber-50/75 border border-amber-200/80 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                          <ModeIcon size={13} />
                          {formatInterviewMode(app.interviewMode)} Scheduled
                        </span>
                        {app.interviewDurationMinutes && (
                          <span className="text-[11px] font-semibold text-amber-800 bg-white/80 border border-amber-200 px-2 py-0.5 rounded-full">
                            {app.interviewDurationMinutes} min
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-slate-900">
                        {new Date(app.interviewScheduledAt).toLocaleString(
                          "en-IN",
                          {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </p>
                      {app.interviewerName && (
                        <p className="inline-flex items-center gap-1 text-xs text-slate-600">
                          <UserCheck size={12} className="text-amber-700" />
                          Interviewer:{" "}
                          <span className="font-medium text-slate-800">
                            {app.interviewerName}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => downloadInterviewIcs(app)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-white border border-amber-200 text-amber-900 hover:bg-amber-100/60 transition-colors cursor-pointer"
                      >
                        <CalendarPlus size={13} />
                        Add to Calendar
                      </button>
                      {app.interviewMeetingLink && (
                        <a
                          href={app.interviewMeetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                        >
                          Join Meeting
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>

                  {app.interviewInstructions && (
                    <p className="text-xs text-slate-700 bg-white/70 border border-amber-200/60 rounded-lg px-3 py-2 whitespace-pre-wrap">
                      {app.interviewInstructions}
                    </p>
                  )}
                </div>
              )}

              {/* Offer Card (visible only once extended by HR) */}
              {app.offerStatus && app.offerStatus !== "draft" && (
                <div
                  className={`mt-4 rounded-xl border p-4 space-y-2 ${
                    app.offerStatus === "accepted"
                      ? "bg-emerald-50/80 border-emerald-200"
                      : app.offerStatus === "declined"
                        ? "bg-rose-50/70 border-rose-200"
                        : "bg-indigo-50/70 border-indigo-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800">
                      <Award
                        size={14}
                        className={
                          app.offerStatus === "accepted"
                            ? "text-emerald-600"
                            : app.offerStatus === "declined"
                              ? "text-rose-600"
                              : "text-indigo-600"
                        }
                      />
                      {formatOfferStatus(app.offerStatus)}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      {app.offeredCtc && (
                        <span className="inline-flex items-center gap-0.5 bg-white/85 border border-slate-200/80 px-2.5 py-0.5 rounded-full text-emerald-700">
                          <IndianRupee size={11} />
                          {app.offeredCtc}
                        </span>
                      )}
                      {app.joiningDate && (
                        <span className="inline-flex items-center gap-1 bg-white/85 border border-slate-200/80 px-2.5 py-0.5 rounded-full text-slate-700">
                          <Calendar size={11} />
                          DOJ:{" "}
                          {new Date(app.joiningDate).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                  {app.offerNotes && (
                    <p className="text-xs text-slate-700 bg-white/70 border border-slate-200/60 rounded-lg px-3 py-2 whitespace-pre-wrap">
                      {app.offerNotes}
                    </p>
                  )}
                </div>
              )}

              <PipelineBar status={app.status} />
            </motion.div>
          );
        })}
      </motion.div>

      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={allApplications.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      <ConfirmDialog
        isOpen={!!withdrawId}
        title="Withdraw Application"
        message="Are you sure you want to withdraw this application? You can re-apply later if the role is still open."
        onConfirm={() => withdrawId && withdrawMutation.mutate(withdrawId)}
        onCancel={() => setWithdrawId(null)}
        isLoading={withdrawMutation.isPending}
      />
    </div>
  );
}
