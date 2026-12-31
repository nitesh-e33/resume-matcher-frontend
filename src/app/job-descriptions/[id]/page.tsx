"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Building2,
  Calendar,
  Sparkles,
  Send,
  Users,
  Pencil,
  Trash2,
  MapPin,
  Clock,
  Bookmark,
  IndianRupee,
  Share2,
  Copy,
  ExternalLink,
} from "lucide-react";
import {
  getJobDescriptionById,
  deleteJobDescription,
  getSavedJobs,
  toggleJobBookmark,
  updateJobDescription,
} from "@/lib/api/job-descriptions";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useAuth } from "@/lib/auth-context";
import { ApplyModal } from "@/components/ApplyModal";
import { BackLink, SkeletonList } from "@/components/ui/MotionPrimitives";

export default function JobDescriptionDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const [showConfirm, setShowConfirm] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await queryClient.cancelQueries({ queryKey: ["job-descriptions", id] });
      return deleteJobDescription(id);
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["job-descriptions", id] });
      queryClient.invalidateQueries({
        queryKey: ["job-descriptions"],
        exact: true,
      });
      toast.success("Job description deleted");
      router.push("/job-descriptions");
    },
    onError: () => {
      toast.error("Failed to delete job description");
    },
  });

  const {
    data: jd,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["job-descriptions", id],
    queryFn: () => getJobDescriptionById(id),
    enabled: !!id && !deleteMutation.isPending && !deleteMutation.isSuccess,
  });

  const { data: savedJobs } = useQuery({
    queryKey: ["saved-jobs"],
    queryFn: getSavedJobs,
    enabled: !isRecruiter,
  });

  const isSaved = useMemo(
    () => (savedJobs ?? []).some((j) => j.id === id),
    [savedJobs, id],
  );

  const bookmarkMutation = useMutation({
    mutationFn: () => toggleJobBookmark(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["saved-jobs"] });
      toast.success(res.saved ? "Saved to bookmarks" : "Removed from bookmarks");
    },
    onError: () => toast.error("Failed to update bookmark"),
  });

  const toggleOpenMutation = useMutation({
    mutationFn: (isOpen: boolean) => updateJobDescription(id, { isOpen }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-descriptions", id] });
      queryClient.invalidateQueries({ queryKey: ["job-descriptions"] });
      toast.success("Job status updated");
    },
    onError: () => toast.error("Failed to update status"),
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto">
        <SkeletonList count={2} height="h-36" />
      </div>
    );
  }

  if (isError || !jd) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-rose-200 p-8 text-center">
        <p className="text-rose-600 font-medium">Job description not found.</p>
        <div className="mt-4">
          <BackLink href="/job-descriptions" label="Back to Jobs" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <BackLink href="/job-descriptions" label="Back to Jobs" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs"
      >
        <div className="pb-6 border-b border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              {jd.companyName && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 rounded-full">
                  <Building2 size={12} />
                  {jd.companyName}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                  jd.isOpen === false
                    ? "bg-slate-100 text-slate-600 border border-slate-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    jd.isOpen === false ? "bg-slate-400" : "bg-emerald-500"
                  }`}
                />
                {jd.isOpen === false ? "Closed" : "Open"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-full">
                <Calendar size={12} />
                {new Date(jd.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>

            {!isRecruiter && (
              <button
                type="button"
                onClick={() => bookmarkMutation.mutate()}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  isSaved
                    ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Bookmark size={13} fill={isSaved ? "currentColor" : "none"} />
                {isSaved ? "Saved" : "Save Job"}
              </button>
            )}

            {isRecruiter && (
              <button
                type="button"
                onClick={() => toggleOpenMutation.mutate(!(jd.isOpen ?? true))}
                disabled={toggleOpenMutation.isPending}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {jd.isOpen === false ? "Reopen Role" : "Mark as Closed"}
              </button>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {jd.title}
          </h1>

          {(jd.location ||
            jd.workMode ||
            jd.employmentType ||
            jd.experienceLevel ||
            jd.salaryRange) && (
            <div className="flex flex-wrap items-center gap-2 mt-4">
              {jd.location && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                  <MapPin size={12} className="text-slate-400" />
                  {jd.location}
                </span>
              )}
              {jd.workMode && (
                <span className="text-xs font-semibold capitalize text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
                  {jd.workMode}
                </span>
              )}
              {jd.employmentType && (
                <span className="inline-flex items-center gap-1 text-xs font-medium capitalize text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                  <Clock size={12} className="text-slate-400" />
                  {jd.employmentType}
                </span>
              )}
              {jd.experienceLevel && (
                <span className="text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                  {jd.experienceLevel}
                </span>
              )}
              {jd.salaryRange && (
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  <IndianRupee size={12} />
                  {jd.salaryRange}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="py-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Role Description
          </h2>
          <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50/70 border border-slate-200/60 rounded-xl p-5">
            {jd.rawText}
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
          {!isRecruiter && (
            <>
              <button
                type="button"
                onClick={() => setShowApplyModal(true)}
                disabled={jd.isOpen === false}
                className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-sm shadow-emerald-600/20 cursor-pointer"
              >
                <Send size={15} />
                {jd.isOpen === false ? "Role Closed" : "Apply Now"}
              </button>
              <Link
                href={`/match?jobDescriptionId=${jd.id}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80 hover:bg-indigo-100/70 transition-colors"
              >
                <Sparkles size={15} />
                Check Match Score
              </Link>
            </>
          )}
          {isRecruiter && (
            <>
              <Link
                href={`/job-descriptions/${jd.id}/applicants`}
                className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-600/20"
              >
                <Users size={15} />
                View Applicants
              </Link>
              <Link
                href={`/match?jobDescriptionId=${jd.id}`}
                className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
              >
                <Sparkles size={15} />
                Bulk Match Resumes
              </Link>
              <Link
                href={`/job-descriptions/${jd.id}/edit`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <Pencil size={14} />
                Edit
              </Link>
              <button
                type="button"
                onClick={() => setShowConfirm(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-600 border border-rose-200 hover:bg-rose-50 transition-colors ml-auto cursor-pointer"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </>
          )}
        </div>

        {/* Shareable Public Job Link Bar */}
        {jd.isOpen !== false && (
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Share2 size={13} className="text-indigo-500" />
              Share public job link
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const url = `${window.location.origin}/jobs/${jd.id}`;
                  try {
                    await navigator.clipboard.writeText(url);
                    toast.success("Public job link copied!");
                  } catch {
                    toast.error("Could not copy link");
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Copy size={12} />
                Copy Link
              </button>
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/jobs/${jd.id}`;
                  const text = `We're hiring: ${jd.title} at ${jd.companyName ?? "Khelo Tech"}! Check your AI resume match & apply here: ${url}`;
                  window.open(
                    `https://wa.me/?text=${encodeURIComponent(text)}`,
                    "_blank",
                    "noopener,noreferrer",
                  );
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
              >
                WhatsApp
                <ExternalLink size={11} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/jobs/${jd.id}`;
                  window.open(
                    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
                    "_blank",
                    "noopener,noreferrer",
                  );
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 cursor-pointer"
              >
                LinkedIn
                <ExternalLink size={11} />
              </button>
              <Link
                href={`/jobs/${jd.id}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100"
              >
                Open Public Page
                <ExternalLink size={11} />
              </Link>
            </div>
          </div>
        )}
      </motion.div>

      <ConfirmDialog
        isOpen={showConfirm}
        title="Delete Job Description"
        message={`Are you sure you want to delete "${jd.title}"? This action cannot be undone.`}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setShowConfirm(false)}
        isLoading={deleteMutation.isPending}
      />
      <ApplyModal
        jobDescriptionId={jd.id}
        jobTitle={jd.title}
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
      />
    </div>
  );
}
