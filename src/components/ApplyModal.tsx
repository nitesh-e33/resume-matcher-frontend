"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  X,
  Send,
  FileText,
  Phone,
  Clock,
  IndianRupee,
  Link2,
} from "lucide-react";
import { getResumes } from "@/lib/api/resumes";
import { applyToJob } from "@/lib/api/applications";
import { ModalShell } from "@/components/ui/ModalShell";

interface ApplyModalProps {
  jobDescriptionId: string;
  jobTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

const NOTICE_OPTIONS = [
  "Immediate",
  "15 Days",
  "30 Days",
  "45 Days",
  "60 Days",
  "90 Days",
];

export function ApplyModal({
  jobDescriptionId,
  jobTitle,
  isOpen,
  onClose,
}: ApplyModalProps) {
  const [resumeId, setResumeId] = useState("");
  const [phone, setPhone] = useState("");
  const [noticePeriod, setNoticePeriod] = useState("");
  const [currentCtc, setCurrentCtc] = useState("");
  const [expectedCtc, setExpectedCtc] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const queryClient = useQueryClient();

  const { data: resumes, isLoading } = useQuery({
    queryKey: ["resumes"],
    queryFn: getResumes,
    enabled: isOpen,
  });

  const resetForm = () => {
    setResumeId("");
    setPhone("");
    setNoticePeriod("");
    setCurrentCtc("");
    setExpectedCtc("");
    setPortfolioUrl("");
  };

  const mutation = useMutation({
    mutationFn: applyToJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      toast.success("Application submitted!");
      onClose();
      resetForm();
    },
    onError: (error: unknown) => {
      const err = error as {
        response?: { data?: { message?: string | string[] } };
      };
      const rawMessage = err?.response?.data?.message;
      const message = Array.isArray(rawMessage)
        ? rawMessage.join(", ")
        : (rawMessage ?? "Failed to submit application");
      toast.error(message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeId) return;

    const trimmedPortfolio = portfolioUrl.trim();
    if (
      trimmedPortfolio &&
      !/^https?:\/\//i.test(trimmedPortfolio)
    ) {
      toast.error("Portfolio / LinkedIn URL must start with https://");
      return;
    }

    mutation.mutate({
      jobDescriptionId,
      resumeId,
      ...(phone.trim() ? { phone: phone.trim() } : {}),
      ...(noticePeriod ? { noticePeriod } : {}),
      ...(currentCtc.trim() ? { currentCtc: currentCtc.trim() } : {}),
      ...(expectedCtc.trim() ? { expectedCtc: expectedCtc.trim() } : {}),
      ...(trimmedPortfolio ? { portfolioUrl: trimmedPortfolio } : {}),
    });
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidth="max-w-lg">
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
              Applying to{" "}
              <span className="font-medium text-slate-700">{jobTitle}</span>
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

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Resume Selector */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Select Resume <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <FileText
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <select
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
              disabled={isLoading}
              required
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

        {/* HR Screening Details */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Screening Details
            </p>
            <span className="text-[11px] text-slate-400">
              Optional · helps HR review faster
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Phone Number
              </label>
              <div className="relative">
                <Phone
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  maxLength={40}
                  className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Notice Period
              </label>
              <div className="relative">
                <Clock
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <select
                  value={noticePeriod}
                  onChange={(e) => setNoticePeriod(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  <option value="">Select notice period</option>
                  {NOTICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Current CTC
              </label>
              <div className="relative">
                <IndianRupee
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={currentCtc}
                  onChange={(e) => setCurrentCtc(e.target.value)}
                  placeholder="e.g. 6 LPA"
                  maxLength={40}
                  className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Expected CTC
              </label>
              <div className="relative">
                <IndianRupee
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={expectedCtc}
                  onChange={(e) => setExpectedCtc(e.target.value)}
                  placeholder="e.g. 9 LPA"
                  maxLength={40}
                  className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              LinkedIn / GitHub / Portfolio URL
            </label>
            <div className="relative">
              <Link2
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://linkedin.com/in/your-profile"
                maxLength={300}
                className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!resumeId || mutation.isPending}
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm shadow-indigo-600/20 cursor-pointer"
          >
            <Send size={14} />
            {mutation.isPending ? "Submitting..." : "Submit Application"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
