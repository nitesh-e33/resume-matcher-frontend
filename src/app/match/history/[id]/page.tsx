"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMatchById, deleteMatch } from "@/lib/api/match";
import { ConfirmDialog } from "@/components/ConfirmDialog";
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

  const scoreColor = (score: number) => {
    if (score >= 75) return "text-green-600 bg-green-50";
    if (score >= 50) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  if (isLoading) {
    return <div className="max-w-3xl mx-auto text-gray-500">Loading...</div>;
  }

  if (isError || !match) {
    return (
      <div className="max-w-3xl mx-auto text-red-600">
        Match result not found.
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        href="/match/history"
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
      >
        ← Back to Match History
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              {match.jobDescriptionTitle ?? "Job Description"}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              vs {match.resumeFilename ?? "Resume"}
            </p>
          </div>
          <span
            className={`text-2xl font-bold px-4 py-1.5 rounded-lg shrink-0 ${scoreColor(
              match.score,
            )}`}
          >
            {match.score}%
          </span>
        </div>

        <p className="text-sm text-gray-700 leading-relaxed mb-6 bg-gray-50 p-4 rounded-lg">
          {match.summary}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-green-700 mb-2">
              Strengths
            </h3>
            <ul className="space-y-2">
              {match.strengths.map((s, i) => (
                <li
                  key={i}
                  className="text-sm text-gray-600 flex gap-2 leading-relaxed"
                >
                  <span className="text-green-500 shrink-0">✓</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-red-700 mb-2">Gaps</h3>
            <ul className="space-y-2">
              {match.gaps.map((g, i) => (
                <li
                  key={i}
                  className="text-sm text-gray-600 flex gap-2 leading-relaxed"
                >
                  <span className="text-red-500 shrink-0">✕</span>
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <button
            onClick={() => setShowConfirm(true)}
            className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50 transition-colors"
          >
            Delete Match Result
          </button>
        </div>
      </div>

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
