"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Users, FileText, Calendar } from "lucide-react";
import {
  getApplicationsForJD,
  updateApplicationStatus,
} from "@/lib/api/applications";
import type { ApplicationStatus } from "@/types";
import { ScoreBadge } from "@/components/ui/ScoreRing";
import {
  BackLink,
  EmptyState,
  SkeletonList,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";

const statusOptions: { value: ApplicationStatus; label: string }[] = [
  { value: "applied", label: "Applied" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "rejected", label: "Rejected" },
  { value: "hired", label: "Hired" },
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <BackLink
          href={`/job-descriptions/${jobDescriptionId}`}
          label="Back to Job Description"
        />
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Applicants
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Review candidates, inspect resumes, and update hiring stage
        </p>
      </div>

      {isLoading && <SkeletonList count={3} />}

      {!isLoading && applications?.length === 0 && (
        <EmptyState
          icon={Users}
          title="No applicants yet"
          description="Candidates who apply to this role will appear here with their match score and resume."
        />
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid gap-3.5"
      >
        {applications?.map((app) => (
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
                </div>
              </div>

              <div className="flex items-center sm:flex-col sm:items-end gap-2 shrink-0">
                {app.matchScore !== undefined && (
                  <ScoreBadge score={app.matchScore} suffix="% match" size="sm" />
                )}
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
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
