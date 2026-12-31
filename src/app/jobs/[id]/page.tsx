"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  MapPin,
  Clock,
  IndianRupee,
  Trophy,
  Sparkles,
  UploadCloud,
  CheckCircle2,
  XCircle,
  Loader2,
  Share2,
  Copy,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { getPublicJobById, previewPublicMatch } from "@/lib/api/public";
import type { PublicMatchPreview } from "@/types";
import { ScoreRing } from "@/components/ui/ScoreRing";

const MAX_FILE_BYTES = 4.5 * 1024 * 1024;

export default function PublicJobDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [matching, setMatching] = useState(false);
  const [matchResult, setMatchResult] = useState<PublicMatchPreview | null>(
    null,
  );

  const { data: job, isLoading, isError } = useQuery({
    queryKey: ["public-job", id],
    queryFn: () => getPublicJobById(id),
    enabled: !!id,
  });

  const getShareUrl = () =>
    typeof window !== "undefined"
      ? `${window.location.origin}/jobs/${id}`
      : "";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      toast.success("Job link copied!");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handleWhatsAppShare = () => {
    if (!job) return;
    const text = `We're hiring: ${job.title} at ${job.companyName ?? "Khelo Tech"}! Check your AI resume match & apply here: ${getShareUrl()}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleLinkedInShare = () => {
    const url = getShareUrl();
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleFilePicked = async (file: File | undefined) => {
    if (!file || !id) return;
    if (file.type !== "application/pdf") {
      toast.error("Please select a PDF resume");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("PDF must be 4.5 MB or smaller");
      return;
    }
    setFileName(file.name);
    setMatching(true);
    try {
      const result = await previewPublicMatch(file, id);
      setMatchResult(result);
    } catch {
      toast.error(
        "Could not match this PDF. Make sure it's a valid, unlocked PDF under 4.5 MB.",
      );
    } finally {
      setMatching(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          void handleFilePicked(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-950 via-blue-900 to-indigo-700 flex items-center justify-center shadow-sm">
              <Trophy size={16} className="text-emerald-400" />
            </div>
            <div className="leading-tight">
              <span className="font-bold text-slate-900 tracking-tight block text-[15px]">
                Khelo Tech
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                Careers Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-2 rounded-xl hover:bg-slate-100/80"
            >
              Sign in
            </Link>
            <Link
              href={`/register?redirect=/job-descriptions/${id}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded-xl transition-colors"
            >
              Apply Now
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 py-10 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft size={15} />
          All Open Roles at Khelo Tech
        </Link>

        {isLoading && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 animate-pulse space-y-4">
            <div className="h-6 w-1/3 bg-slate-200 rounded" />
            <div className="h-10 w-2/3 bg-slate-200 rounded" />
            <div className="h-40 bg-slate-100 rounded-xl" />
          </div>
        )}

        {(isError || (!isLoading && !job)) && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
            <h1 className="text-xl font-bold text-slate-900">
              Role Not Available
            </h1>
            <p className="text-sm text-slate-500">
              This position may have been closed or removed. Browse other open
              roles at Khelo Tech.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 mt-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-800"
            >
              Browse Open Roles
              <ArrowRight size={14} />
            </Link>
          </div>
        )}

        {job && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Full JD */}
            <article className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
              <div className="space-y-3 pb-5 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 rounded-full">
                    <Building2 size={12} />
                    {job.companyName ?? "Khelo Tech & Strategy Pvt. Ltd."}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Actively Hiring
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  {job.title}
                </h1>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {job.location && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                      <MapPin size={12} className="text-slate-400" />
                      {job.location}
                    </span>
                  )}
                  {job.workMode && (
                    <span className="text-xs font-semibold capitalize text-sky-700 bg-sky-50 px-3 py-1 rounded-full">
                      {job.workMode}
                    </span>
                  )}
                  {job.employmentType && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium capitalize text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                      <Clock size={12} className="text-slate-400" />
                      {job.employmentType}
                    </span>
                  )}
                  {job.experienceLevel && (
                    <span className="text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                      {job.experienceLevel}
                    </span>
                  )}
                  {job.salaryRange && (
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                      <IndianRupee size={12} />
                      {job.salaryRange}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Role Description
                </h2>
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {job.rawText}
                </div>
              </div>

              {/* Share Strip */}
              <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Share2 size={13} />
                  Share this role
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Copy size={12} />
                    Copy Link
                  </button>
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                  >
                    WhatsApp
                    <ExternalLink size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={handleLinkedInShare}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 cursor-pointer"
                  >
                    LinkedIn
                    <ExternalLink size={11} />
                  </button>
                </div>
              </div>
            </article>

            {/* Right Sidebar: Apply + Instant AI Fit Check */}
            <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
              <div className="bg-slate-950 text-white rounded-2xl p-6 space-y-4 shadow-md">
                <h2 className="text-lg font-bold tracking-tight">
                  Ready to apply?
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Create a free candidate profile in seconds and apply directly
                  to the Khelo Tech hiring team.
                </p>
                <div className="space-y-2">
                  <Link
                    href={`/login?redirect=/job-descriptions/${job.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors"
                  >
                    Sign in &amp; Apply
                    <ArrowRight size={15} />
                  </Link>
                  <Link
                    href={`/register?redirect=/job-descriptions/${job.id}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/15 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                  >
                    Create Free Account
                  </Link>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-indigo-200/80 p-5 shadow-xs space-y-3.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Sparkles size={17} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Instant AI Match Preview
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Check your % fit before applying — no login needed.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={matching}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                >
                  {matching ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Analyzing PDF...
                    </>
                  ) : (
                    <>
                      <UploadCloud size={14} />
                      {fileName ? "Test Another PDF" : "Upload Resume PDF"}
                    </>
                  )}
                </button>

                <p className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                  <ShieldCheck size={11} className="text-emerald-500" />
                  Max 4.5 MB · Guest PDFs are never stored
                </p>

                {matchResult && (
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex flex-col items-center">
                      <ScoreRing
                        score={matchResult.score}
                        size={88}
                        strokeWidth={7}
                        showLabel
                      />
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3">
                      {matchResult.summary}
                    </p>
                    <div className="space-y-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1 flex items-center gap-1">
                          <CheckCircle2 size={11} /> Top Strengths
                        </p>
                        <ul className="space-y-1">
                          {matchResult.strengths.slice(0, 3).map((s, i) => (
                            <li
                              key={i}
                              className="text-[11px] text-slate-600 leading-snug"
                            >
                              • {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700 mb-1 flex items-center gap-1">
                          <XCircle size={11} /> Key Gaps
                        </p>
                        <ul className="space-y-1">
                          {matchResult.gaps.slice(0, 3).map((g, i) => (
                            <li
                              key={i}
                              className="text-[11px] text-slate-600 leading-snug"
                            >
                              • {g}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
