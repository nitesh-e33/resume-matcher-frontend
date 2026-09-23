"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, Variants } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Users } from "lucide-react";
import {
  getApplicationsForJD,
  updateApplicationStatus,
} from "@/lib/api/applications";
import type { ApplicationStatus } from "@/types";

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

const statusOptions: { value: ApplicationStatus; label: string }[] = [
  { value: "applied", label: "Applied" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "rejected", label: "Rejected" },
  { value: "hired", label: "Hired" },
];

const statusStyles: Record<ApplicationStatus, string> = {
  applied: "bg-blue-50 text-blue-600 border-blue-200",
  shortlisted: "bg-purple-50 text-purple-600 border-purple-200",
  interview: "bg-amber-50 text-amber-600 border-amber-200",
  rejected: "bg-red-50 text-red-600 border-red-200",
  hired: "bg-green-50 text-green-600 border-green-200",
};

const scoreColor = (score: number) => {
  if (score >= 75) return "text-green-600 bg-green-50";
  if (score >= 50) return "text-yellow-600 bg-yellow-50";
  return "text-red-600 bg-red-50";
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
    <div className="max-w-4xl mx-auto">
      <Link
        href={`/job-descriptions/${jobDescriptionId}`}
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
      >
        ← Back to Job Description
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">Applicants</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage candidates who applied to this job
        </p>
      </div>

      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-gray-100 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading && applications?.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <Users size={20} className="text-gray-400" />
          </div>
          <p className="text-gray-500">No applicants yet.</p>
        </div>
      )}

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4"
      >
        {applications?.map((app) => (
          <motion.div
            key={app.id}
            variants={item}
            className="bg-white rounded-2xl border border-gray-200 p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-medium text-gray-900">
                  {app.candidateName}
                </h3>
                <Link
                  href={`/resumes/${app.resumeId}`}
                  className="text-sm text-blue-600 hover:underline mt-0.5 inline-block"
                >
                  {app.resumeFilename}
                </Link>
                <p className="text-xs text-gray-400 mt-2">
                  Applied on{" "}
                  {new Date(app.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                {app.matchScore !== undefined && (
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg ${scoreColor(
                      app.matchScore,
                    )}`}
                  >
                    {app.matchScore}% match
                  </span>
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
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${statusStyles[app.status]}`}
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
