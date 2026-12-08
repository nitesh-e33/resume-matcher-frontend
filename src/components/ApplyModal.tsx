"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { X, Send, FileText } from "lucide-react";
import { getResumes } from "@/lib/api/resumes";
import { applyToJob } from "@/lib/api/applications";
import { ModalShell } from "@/components/ui/ModalShell";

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
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      const message =
        err?.response?.data?.message ?? "Failed to submit application";
      toast.error(message);
    },
  });

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidth="max-w-md">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <Send size={18} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Submit Application
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
              Applying to <span className="font-medium text-slate-700">{jobTitle}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <div className="mb-6">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Select Resume
        </label>
        <div className="relative">
          <FileText
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <select
            value={resumeId}
            onChange={(e) => setResumeId(e.target.value)}
            disabled={isLoading}
            className="w-full border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          >
            <option value="">
              {isLoading ? "Loading your resumes..." : "Choose a resume"}
            </option>
            {resumes?.map((resume) => (
              <option key={resume.id} value={resume.id}>
                {resume.originalFilename}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => mutation.mutate({ jobDescriptionId, resumeId })}
          disabled={!resumeId || mutation.isPending}
          className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm shadow-indigo-600/20 cursor-pointer"
        >
          <Send size={14} />
          {mutation.isPending ? "Submitting..." : "Submit Application"}
        </button>
      </div>
    </ModalShell>
  );
}
