"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { getResumes } from "@/lib/api/resumes";
import { applyToJob } from "@/lib/api/applications";

interface ApplyModalProps {
  jobDescriptionId: string;
  jobTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ApplyModal({
  jobDescriptionId,
  jobTitle,
  isOpen,
  onClose,
}: ApplyModalProps) {
  const [resumeId, setResumeId] = useState("");
  const queryClient = useQueryClient();

  const { data: resumes, isLoading } = useQuery({
    queryKey: ["resumes"],
    queryFn: getResumes,
    enabled: isOpen,
  });

  const mutation = useMutation({
    mutationFn: applyToJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      toast.success("Application submitted!");
      onClose();
      setResumeId("");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ?? "Failed to submit application";
      toast.error(message);
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Apply</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Applying to{" "}
          <span className="font-medium text-gray-700">{jobTitle}</span>
        </p>

        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Select Resume
        </label>
        <select
          value={resumeId}
          onChange={(e) => setResumeId(e.target.value)}
          disabled={isLoading}
          className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 mb-5"
        >
          <option value="">Choose a resume</option>
          {resumes?.map((resume) => (
            <option key={resume.id} value={resume.id}>
              {resume.originalFilename}
            </option>
          ))}
        </select>

        <div className="flex gap-3">
          <button
            onClick={() => mutation.mutate({ jobDescriptionId, resumeId })}
            disabled={!resumeId || mutation.isPending}
            className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {mutation.isPending ? "Submitting..." : "Submit Application"}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
