"use client";

import { useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  X,
  UserPlus,
  FileText,
  UploadCloud,
  Loader2,
  Phone,
  Mail,
  Clock,
  IndianRupee,
  Link2,
} from "lucide-react";
import { addManualApplicant } from "@/lib/api/applications";
import { getResumes, uploadResume } from "@/lib/api/resumes";
import { ModalShell } from "@/components/ui/ModalShell";

interface AddManualCandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobDescriptionId: string;
  presetResumeId?: string;
  presetResumeFilename?: string;
  presetMatchResultId?: string;
  presetMatchScore?: number;
  onSuccess?: (resumeId: string) => void;
}

function guessNameFromFilename(filename?: string): string {
  if (!filename) return "";
  const cleaned = filename
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b(resume|cv|final|updated|latest|v\d+)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  return cleaned
    .split(" ")
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export function AddManualCandidateModal(props: AddManualCandidateModalProps) {
  return (
    <ModalShell isOpen={props.isOpen} onClose={props.onClose} maxWidth="max-w-lg">
      {props.isOpen && (
        <AddManualCandidateForm
          key={`${props.presetResumeId ?? "picker"}-${props.presetMatchResultId ?? "new"}`}
          {...props}
        />
      )}
    </ModalShell>
  );
}

function AddManualCandidateForm({
  onClose,
  jobDescriptionId,
  presetResumeId,
  presetResumeFilename,
  presetMatchResultId,
  presetMatchScore,
  onSuccess,
}: AddManualCandidateModalProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [resumeId, setResumeId] = useState(presetResumeId ?? "");
  const [candidateName, setCandidateName] = useState(() =>
    guessNameFromFilename(presetResumeFilename),
  );
  const [candidateEmail, setCandidateEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState<"referral" | "recruiter_added">(
    "referral",
  );
  const [noticePeriod, setNoticePeriod] = useState("");
  const [currentCtc, setCurrentCtc] = useState("");
  const [expectedCtc, setExpectedCtc] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const { data: resumes, isLoading: loadingResumes } = useQuery({
    queryKey: ["resumes"],
    queryFn: getResumes,
    enabled: !presetResumeId,
  });

  const mutation = useMutation({
    mutationFn: addManualApplicant,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "jd", jobDescriptionId],
      });
      toast.success("Candidate added to Applicants Pipeline!");
      onSuccess?.(resumeId);
      onClose();
    },
    onError: (error: unknown) => {
      const err = error as {
        response?: { data?: { message?: string | string[] } };
      };
      const raw = err?.response?.data?.message;
      toast.error(
        Array.isArray(raw)
          ? raw.join(", ")
          : (raw ?? "Failed to add candidate to pipeline"),
      );
    },
  });

  const handleUploadNewPdf = async (file: File | undefined) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Only PDF files are allowed");
      return;
    }
    setUploadingPdf(true);
    try {
      const uploaded = await uploadResume(file);
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      setResumeId(uploaded.id);
      if (!candidateName.trim()) {
        setCandidateName(guessNameFromFilename(uploaded.originalFilename));
      }
      toast.success(`Uploaded "${uploaded.originalFilename}"`);
    } catch {
      toast.error("Failed to upload PDF resume");
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeId || !candidateName.trim()) return;

    const trimmedPortfolio = portfolioUrl.trim();
    if (trimmedPortfolio && !/^https?:\/\//i.test(trimmedPortfolio)) {
      toast.error("Portfolio / LinkedIn URL must start with https://");
      return;
    }

    mutation.mutate({
      jobDescriptionId,
      resumeId,
      candidateName: candidateName.trim(),
      source,
      ...(presetMatchResultId ? { matchResultId: presetMatchResultId } : {}),
      ...(candidateEmail.trim()
        ? { candidateEmail: candidateEmail.trim() }
        : {}),
      ...(phone.trim() ? { phone: phone.trim() } : {}),
      ...(noticePeriod ? { noticePeriod } : {}),
      ...(currentCtc.trim() ? { currentCtc: currentCtc.trim() } : {}),
      ...(expectedCtc.trim() ? { expectedCtc: expectedCtc.trim() } : {}),
      ...(trimmedPortfolio ? { portfolioUrl: trimmedPortfolio } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    });
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          void handleUploadNewPdf(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <UserPlus size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Add Candidate to Pipeline
              </h3>
              <p className="text-xs text-slate-500">
                Add a referral or manually sourced candidate to schedule
                interviews &amp; track offers
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Resume Picker or Preset */}
        {presetResumeId ? (
          <div className="flex items-center justify-between gap-2 bg-indigo-50/70 border border-indigo-200/70 rounded-xl px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 font-mono font-medium text-indigo-900 truncate">
              <FileText size={14} className="text-indigo-600 shrink-0" />
              <span className="truncate">{presetResumeFilename}</span>
            </span>
            {presetMatchScore !== undefined && (
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                {presetMatchScore}% Match Linked
              </span>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-600">
                Resume PDF <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPdf}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer disabled:opacity-50"
              >
                {uploadingPdf ? (
                  <>
                    <Loader2 size={12} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <UploadCloud size={13} />
                    Upload new PDF
                  </>
                )}
              </button>
            </div>
            <select
              value={resumeId}
              onChange={(e) => {
                const nextId = e.target.value;
                setResumeId(nextId);
                const picked = resumes?.find((r) => r.id === nextId);
                if (picked && !candidateName.trim()) {
                  setCandidateName(
                    guessNameFromFilename(picked.originalFilename),
                  );
                }
              }}
              required
              disabled={loadingResumes}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">
                {loadingResumes
                  ? "Loading resumes..."
                  : "Select an uploaded resume"}
              </option>
              {resumes?.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.originalFilename}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Source Toggle */}
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: "referral", label: "Referral" },
              { id: "recruiter_added", label: "HR Sourced / Call" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSource(opt.id)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                source === opt.id
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Name & Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Candidate Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              maxLength={120}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Email <span className="text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <Mail
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="rahul@email.com"
                className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Phone <span className="text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <Phone
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Notice Period
            </label>
            <div className="relative">
              <Clock
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={noticePeriod}
                onChange={(e) => setNoticePeriod(e.target.value)}
                className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="">Select</option>
                <option value="Immediate">Immediate</option>
                <option value="15 Days">15 Days</option>
                <option value="30 Days">30 Days</option>
                <option value="45 Days">45 Days</option>
                <option value="60 Days">60 Days</option>
                <option value="90 Days">90 Days</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Expected CTC
            </label>
            <div className="relative">
              <IndianRupee
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={expectedCtc}
                onChange={(e) => setExpectedCtc(e.target.value)}
                placeholder="e.g. 10 LPA"
                className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Current CTC
            </label>
            <input
              type="text"
              value={currentCtc}
              onChange={(e) => setCurrentCtc(e.target.value)}
              placeholder="e.g. 7 LPA"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              LinkedIn / Portfolio
            </label>
            <div className="relative">
              <Link2
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Referral / Call Notes <span className="text-slate-400">(optional)</span>
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Referred by Amit, spoke on call — available for interview this week..."
            maxLength={2000}
            className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!resumeId || !candidateName.trim() || mutation.isPending}
            className="inline-flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
          >
            <UserPlus size={14} />
            {mutation.isPending ? "Adding..." : "Add to Pipeline"}
          </button>
        </div>
      </form>
    </>
  );
}
