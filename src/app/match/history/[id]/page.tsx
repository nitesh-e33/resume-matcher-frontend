"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Trash2 } from "lucide-react";
import { getMatchById, deleteMatch } from "@/lib/api/match";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ScoreBadge, ScoreRing } from "@/components/ui/ScoreRing";
import { BackLink, SkeletonList } from "@/components/ui/MotionPrimitives";
import { AuthenticityCard } from "@/components/AuthenticityCard";
import toast from "react-hot-toast";

export default function MatchDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showConfirm, setShowConfirm] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await queryClient.cancelQueries({ queryKey: ["match", id] });
      return deleteMatch(id);
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["match", id] });
      queryClient.invalidateQueries({ queryKey: ["match"], exact: true });
      toast.success("Match result deleted");
      router.push("/match/history");
    },
    onError: () => {
      toast.error("Failed to delete match result");
    },
  });

  const {
    data: match,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["match", id],
    queryFn: () => getMatchById(id),
    enabled: !!id && !deleteMutation.isPending && !deleteMutation.isSuccess,
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto">
        <SkeletonList count={2} height="h-40" />
      </div>
    );
  }

  if (isError || !match) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-rose-200 p-8 text-center">
        <p className="text-rose-600 font-medium">Match result not found.</p>
        <div className="mt-4">
          <BackLink href="/match/history" label="Back to Match History" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <BackLink href="/match/history" label="Back to Match History" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="min-w-0">
            <div className="mb-2">
              <ScoreBadge score={match.score} suffix="% Match" size="sm" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {match.jobDescriptionTitle ?? "Job Description"}
            </h1>
            <p className="text-xs font-mono text-slate-500 mt-1">
              vs {match.resumeFilename ?? "Resume"}
            </p>
          </div>
          <ScoreRing score={match.score} size={96} strokeWidth={8} showLabel />
        </div>

        <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
            AI Summary
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            {match.summary}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-3 flex items-center gap-1.5">
              <CheckCircle2 size={14} /> Strengths
            </h3>
            <ul className="space-y-2.5">
              {match.strengths.map((s, i) => (
                <li
                  key={i}
                  className="text-sm text-slate-700 flex items-start gap-2 leading-relaxed"
                >
                  <CheckCircle2
                    size={15}
                    className="text-emerald-600 shrink-0 mt-0.5"
                  />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-rose-50/60 border border-rose-200/70 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-700 mb-3 flex items-center gap-1.5">
              <XCircle size={14} /> Gaps
            </h3>
            <ul className="space-y-2.5">
              {match.gaps.map((g, i) => (
                <li
                  key={i}
                  className="text-sm text-slate-700 flex items-start gap-2 leading-relaxed"
                >
                  <XCircle
                    size={15}
                    className="text-rose-500 shrink-0 mt-0.5"
                  />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-2">
          <AuthenticityCard match={match} />
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={() => setShowConfirm(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-rose-600 border border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <Trash2 size={15} />
            Delete Match Result
          </button>
        </div>
      </motion.div>

      <ConfirmDialog
        isOpen={showConfirm}
        title="Delete Match Result"
        message="Are you sure you want to delete this match result? This action cannot be undone."
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setShowConfirm(false)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
