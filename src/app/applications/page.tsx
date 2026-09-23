"use client";

import { motion, Variants } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import { getMyApplications } from "@/lib/api/applications";
import type { ApplicationStatus } from "@/types";

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

const statusStyles: Record<ApplicationStatus, string> = {
  applied: "bg-blue-50 text-blue-600",
  shortlisted: "bg-purple-50 text-purple-600",
  interview: "bg-amber-50 text-amber-600",
  rejected: "bg-red-50 text-red-600",
  hired: "bg-green-50 text-green-600",
};

const statusLabels: Record<ApplicationStatus, string> = {
  applied: "Applied",
  shortlisted: "Shortlisted",
  interview: "Interview",
  rejected: "Rejected",
  hired: "Hired",
};

export default function MyApplicationsPage() {
  const { data: applications, isLoading } = useQuery({
    queryKey: ["applications"],
    queryFn: getMyApplications,
  });

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">
          My Applications
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Track the status of jobs you&apos;ve applied to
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
            <ClipboardList size={20} className="text-gray-400" />
          </div>
          <p className="text-gray-500">No applications yet.</p>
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
                  {app.jobDescriptionTitle}
                </h3>
                {app.companyName && (
                  <p className="text-sm text-blue-600 font-medium mt-0.5">
                    {app.companyName}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  Applied with {app.resumeFilename} on{" "}
                  {new Date(app.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
              <span
                className={`text-xs font-semibold px-3 py-1.5 rounded-full shrink-0 ${statusStyles[app.status]}`}
              >
                {statusLabels[app.status]}
              </span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
