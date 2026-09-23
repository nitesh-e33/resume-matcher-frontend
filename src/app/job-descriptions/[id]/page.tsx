"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  getJobDescriptionById,
  deleteJobDescription,
} from "@/lib/api/job-descriptions";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useAuth } from "@/lib/auth-context";
import { ApplyModal } from "@/components/ApplyModal";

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
    return <div className="max-w-3xl mx-auto text-gray-500">Loading...</div>;
  }

  if (isError || !jd) {
    return (
      <div className="max-w-3xl mx-auto text-red-600">
        Job description not found.
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        href="/job-descriptions"
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
      >
        ← Back
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <h1 className="text-2xl font-semibold text-gray-900">{jd.title}</h1>
        {jd.companyName && (
          <p className="text-blue-600 font-medium mt-1">{jd.companyName}</p>
        )}
        <p className="text-sm text-gray-400 mt-2 mb-6">
          Posted on{" "}
          {new Date(jd.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>

        <div className="border-t border-gray-100 pt-6">
          <h2 className="text-sm font-medium text-gray-700 mb-2">
            Full Description
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
            {jd.rawText}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 flex gap-3">
          {!isRecruiter && (
            <>
              <button
                onClick={() => setShowApplyModal(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
              >
                Apply Now
              </button>
              <Link
                href={`/match?jobDescriptionId=${jd.id}`}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Check Match Score
              </Link>
            </>
          )}
          {isRecruiter && (
            <>
              <Link
                href={`/job-descriptions/${jd.id}/applicants`}
                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
              >
                View Applicants
              </Link>
              <Link
                href={`/match?jobDescriptionId=${jd.id}`}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Bulk Match Resumes
              </Link>
              <Link
                href={`/job-descriptions/${jd.id}/edit`}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Edit
              </Link>
              <button
                onClick={() => setShowConfirm(true)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50 transition-colors"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>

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
