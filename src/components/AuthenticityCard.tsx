"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Sparkles,
  FileWarning,
  Info,
} from "lucide-react";
import { analyzeMatchAuthenticity } from "@/lib/api/match";
import { useAuth } from "@/lib/auth-context";
import { ScoreRing } from "@/components/ui/ScoreRing";
import type {
  AuthenticityAnalysis,
  AuthenticityRiskLevel,
  MatchResult,
} from "@/types";

export function AuthenticityRiskBadge({
  riskLevel,
  score,
}: {
  riskLevel: AuthenticityRiskLevel;
  score?: number;
}) {
  const styles =
    riskLevel === "Low"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : riskLevel === "Medium"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-rose-50 text-rose-700 border-rose-200";

  const Icon =
    riskLevel === "Low"
      ? ShieldCheck
      : riskLevel === "Medium"
        ? AlertTriangle
        : ShieldAlert;

  const label =
    riskLevel === "Low"
      ? "Low AI Risk"
      : riskLevel === "Medium"
        ? "Needs Verification"
        : "High Risk";

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${styles}`}
    >
      <Icon size={12} />
      {label}
      {typeof score === "number" ? ` · ${score}%` : ""}
    </span>
  );
}

function SignalBar({ label, value }: { label: string; value: number }) {
  const barColor =
    value >= 75
      ? "bg-emerald-500"
      : value >= 50
        ? "bg-amber-500"
        : "bg-rose-500";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600">{label}</span>
        <span className="font-semibold text-slate-900 tabular-nums">
          {value}%
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className={`h-full rounded-full ${barColor}`}
        />
      </div>
    </div>
  );
}

export function AuthenticityCard({
  match,
  onUpdated,
}: {
  match: MatchResult;
  onUpdated?: (updated: MatchResult) => void;
}) {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const queryClient = useQueryClient();
  const [localAnalysis, setLocalAnalysis] =
    useState<AuthenticityAnalysis | null>(match.authenticity ?? null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const analysis = localAnalysis ?? match.authenticity ?? null;

  const analyzeMutation = useMutation({
    mutationFn: (refresh: boolean) =>
      analyzeMatchAuthenticity(match.id, refresh),
    onSuccess: (updated) => {
      if (updated.authenticity) {
        setLocalAnalysis(updated.authenticity);
      }
      queryClient.setQueryData(["match", match.id], updated);
      queryClient.invalidateQueries({ queryKey: ["match"], exact: true });
      onUpdated?.(updated);
      toast.success("Authenticity analysis ready");
    },
    onError: () => {
      toast.error("Failed to analyze authenticity. Please try again.");
    },
  });

  const handleCopyQuestion = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      toast.error("Could not copy question");
    }
  };

  if (!analysis) {
    return (
      <div className="rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50/60 via-white to-violet-50/40 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
              <ShieldCheck size={14} />
              Resume Authenticity &amp; JD-Stuffing Check
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              {isRecruiter
                ? "Detect verbatim JD copying, generic AI buzzwords, skills listed without project evidence, and generate targeted interview verification questions."
                : "Check whether your resume sounds overly generic or copied from the JD, and see which verification questions recruiters might ask."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => analyzeMutation.mutate(false)}
            disabled={analyzeMutation.isPending}
            className="shrink-0 inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors shadow-sm shadow-indigo-600/20 cursor-pointer"
          >
            <Sparkles size={15} />
            {analyzeMutation.isPending
              ? "Analyzing..."
              : "Check Authenticity"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 space-y-5 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <AuthenticityRiskBadge riskLevel={analysis.riskLevel} />
            <button
              type="button"
              onClick={() => analyzeMutation.mutate(true)}
              disabled={analyzeMutation.isPending}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-600 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RefreshCw
                size={12}
                className={analyzeMutation.isPending ? "animate-spin" : ""}
              />
              {analyzeMutation.isPending ? "Re-checking..." : "Re-analyze"}
            </button>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Authenticity &amp; Originality Report
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {analysis.verdict}
          </p>
        </div>
        <div className="shrink-0">
          <ScoreRing
            score={analysis.authenticityScore}
            size={84}
            strokeWidth={7}
            showLabel
          />
        </div>
      </div>

      {/* Deterministic stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <p className="text-[11px] font-medium text-slate-500">
            Exact JD Overlap
          </p>
          <p className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
            {analysis.jdOverlapPercent}%
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <p className="text-[11px] font-medium text-slate-500">
            Copied Phrases
          </p>
          <p className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
            {analysis.copiedPhrases.length}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <p className="text-[11px] font-medium text-slate-500">
            AI Buzzwords
          </p>
          <p className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
            {analysis.aiBuzzwordsFound.length}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <p className="text-[11px] font-medium text-slate-500">
            Unsupported Skills
          </p>
          <p className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
            {analysis.unsupportedSkills.length}
          </p>
        </div>
      </div>

      {/* 4 Signal Breakdown Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <SignalBar
          label="Originality vs JD Copy"
          value={analysis.breakdown.jdCopyScore}
        />
        <SignalBar
          label="Project & Evidence Depth"
          value={analysis.breakdown.evidenceDepthScore}
        />
        <SignalBar
          label="Human Voice & Specificity"
          value={analysis.breakdown.humanVoiceScore}
        />
        <SignalBar
          label="Timeline & Claim Consistency"
          value={analysis.breakdown.consistencyScore}
        />
      </div>

      {/* Red Flags vs Green Flags */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-rose-50/60 border border-rose-200/70 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-700 mb-3 flex items-center gap-1.5">
            <XCircle size={14} /> Red Flags
          </h3>
          {analysis.redFlags.length === 0 ? (
            <p className="text-xs text-slate-500">No major red flags detected.</p>
          ) : (
            <ul className="space-y-2">
              {analysis.redFlags.map((flag, i) => (
                <li
                  key={i}
                  className="text-sm text-slate-700 flex items-start gap-2 leading-relaxed"
                >
                  <FileWarning
                    size={14}
                    className="text-rose-500 shrink-0 mt-1"
                  />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-3 flex items-center gap-1.5">
            <CheckCircle2 size={14} /> Genuine Signals
          </h3>
          {analysis.greenFlags.length === 0 ? (
            <p className="text-xs text-slate-500">
              Limited specific evidence found.
            </p>
          ) : (
            <ul className="space-y-2">
              {analysis.greenFlags.map((flag, i) => (
                <li
                  key={i}
                  className="text-sm text-slate-700 flex items-start gap-2 leading-relaxed"
                >
                  <CheckCircle2
                    size={14}
                    className="text-emerald-600 shrink-0 mt-1"
                  />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Unsupported Skills / Copied Phrases / Buzzwords */}
      {(analysis.unsupportedSkills.length > 0 ||
        analysis.copiedPhrases.length > 0 ||
        analysis.aiBuzzwordsFound.length > 0) && (
        <div className="space-y-3">
          {analysis.unsupportedSkills.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Skills Listed Without Project Evidence
              </p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.unsupportedSkills.map((skill, i) => (
                  <span
                    key={i}
                    className="text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {analysis.copiedPhrases.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Verbatim Phrases Copied from JD
              </p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.copiedPhrases.map((phrase, i) => (
                  <span
                    key={i}
                    className="text-xs bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-lg"
                  >
                    &ldquo;{phrase}&rdquo;
                  </span>
                ))}
              </div>
            </div>
          )}

          {analysis.aiBuzzwordsFound.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Generic AI Clichés Detected
              </p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.aiBuzzwordsFound.map((word, i) => (
                  <span
                    key={i}
                    className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Verification Questions */}
      {analysis.verificationQuestions.length > 0 && (
        <div className="rounded-xl bg-indigo-50/60 border border-indigo-200/70 p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
            <HelpCircle size={14} />
            {isRecruiter
              ? "Ask These in Interview to Verify Claims"
              : "Verification Questions Recruiters May Ask"}
          </h3>
          <ul className="space-y-2">
            {analysis.verificationQuestions.map((q, i) => (
              <li
                key={i}
                className="flex items-start justify-between gap-2 bg-white/80 border border-indigo-100 rounded-lg px-3 py-2 text-sm text-slate-700"
              >
                <span className="leading-relaxed">
                  <span className="font-semibold text-indigo-600 mr-1.5">
                    Q{i + 1}.
                  </span>
                  {q}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyQuestion(q, i)}
                  title="Copy question"
                  className="shrink-0 p-1 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                >
                  {copiedIdx === i ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Fairness disclaimer */}
      <p className="text-xs text-slate-400 flex items-start gap-1.5 pt-2 border-t border-slate-100">
        <Info size={13} className="shrink-0 mt-0.5" />
        <span>{analysis.disclaimer}</span>
      </p>
    </div>
  );
}
