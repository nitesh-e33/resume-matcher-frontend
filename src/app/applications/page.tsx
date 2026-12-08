"use client";

import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, Building2, FileText, Calendar } from "lucide-react";
import { getMyApplications } from "@/lib/api/applications";
import type { ApplicationStatus } from "@/types";
import {
  EmptyState,
  SkeletonList,
  StatusBadge,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";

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
  const { data: applications, isLoading } = useQuery({
    queryKey: ["applications"],
    queryFn: getMyApplications,
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          My Applications
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Track live hiring progress across all roles you&apos;ve applied to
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
        {applications?.map((app) => (
          <motion.div
            key={app.id}
            variants={fadeUpItem}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-200/80 transition-colors"
          >
            <div className="flex items-start justify-between gap-4">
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
              </div>
              <StatusBadge status={app.status} />
            </div>

            <PipelineBar status={app.status} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
