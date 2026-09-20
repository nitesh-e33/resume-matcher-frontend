"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getMatches } from "@/lib/api/match";

export default function MatchHistoryPage() {
  const { data: matches, isLoading } = useQuery({
    queryKey: ["match"],
    queryFn: getMatches,
  });

  const scoreColor = (score: number) => {
    if (score >= 75) return "text-green-600 bg-green-50";
    if (score >= 50) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Match History
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            All resume-to-job matches run so far
          </p>
        </div>
        <Link
          href="/match"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          + Run New Match
        </Link>
      </div>

      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-gray-100 rounded-xl animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading && matches?.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">No matches run yet.</p>
          <Link
            href="/match"
            className="text-blue-600 text-sm font-medium mt-2 inline-block hover:underline"
          >
            Run your first match →
          </Link>
        </div>
      )}

      <div className="grid gap-4">
        {matches?.map((match) => (
          <Link
            key={match.id}
            href={`/match/history/${match.id}`}
            className="block bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-300 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-medium text-gray-900 truncate">
                  {match.jobDescriptionTitle ?? "Job Description"}
                </h3>
                <p className="text-sm text-gray-500 mt-0.5 truncate">
                  vs {match.resumeFilename ?? "Resume"}
                </p>
              </div>
              <span
                className={`text-lg font-bold px-3 py-1 rounded-lg shrink-0 ${scoreColor(
                  match.score,
                )}`}
              >
                {match.score}%
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
