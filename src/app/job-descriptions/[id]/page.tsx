"use client";

import { useState } from "react";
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
} from "lucide-react";
import {
  getJobDescriptionById,
  deleteJobDescription,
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
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {jd.companyName && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 rounded-full">
                <Building2 size={12} />
                {jd.companyName}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-full">
              <Calendar size={12} />
              Posted{" "}
              {new Date(jd.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {jd.title}
          </h1>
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
                className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-600/20 cursor-pointer"
              >
                <Send size={15} />
                Apply Now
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
