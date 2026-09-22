"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getJobDescriptions } from "@/lib/api/job-descriptions";
import { getResumes } from "@/lib/api/resumes";
import { createCandidateMatch, createBulkMatch } from "@/lib/api/match";
import { useAuth } from "@/lib/auth-context";
import type { MatchResult } from "@/types";

export default function MatchPage() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const searchParams = useSearchParams();

  const [jobDescriptionId, setJobDescriptionId] = useState(
    searchParams.get("jobDescriptionId") ?? "",
  );
  const [resumeId, setResumeId] = useState(searchParams.get("resumeId") ?? "");
  const [selectedResumeIds, setSelectedResumeIds] = useState<string[]>([]);

  const { data: jobDescriptions, isLoading: loadingJDs } = useQuery({
    queryKey: ["job-descriptions"],
    queryFn: getJobDescriptions,
  });

  const { data: resumes, isLoading: loadingResumes } = useQuery({
    queryKey: ["resumes"],
    queryFn: getResumes,
  });

  const candidateMutation = useMutation({
    mutationFn: createCandidateMatch,
    onSuccess: () => toast.success("Match analysis complete"),
    onError: () => toast.error("Failed to run match. Please try again."),
  });

  const bulkMutation = useMutation({
    mutationFn: createBulkMatch,
    onSuccess: () => toast.success("Bulk match complete"),
    onError: () => toast.error("Failed to run bulk match. Please try again."),
  });

  const toggleResumeSelection = (id: string) => {
    setSelectedResumeIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
    );
  };

  const scoreColor = (score: number) => {
    if (score >= 75) return "text-green-600 bg-green-50";
    if (score >= 50) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  const singleResult = candidateMutation.data;
  const bulkResults = bulkMutation.data;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">
        {isRecruiter ? "Bulk Match Resumes" : "Match Resume to Job"}
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        {isRecruiter
          ? "Select a job and resumes to rank candidates automatically"
          : "Select a job description and your resume to get an AI-powered match score"}
      </p>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Job Description
          </label>
          <select
            value={jobDescriptionId}
            onChange={(e) => setJobDescriptionId(e.target.value)}
            disabled={loadingJDs}
            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select a job description</option>
            {jobDescriptions?.map((jd) => (
              <option key={jd.id} value={jd.id}>
                {jd.title}
                {jd.companyName ? ` — ${jd.companyName}` : ""}
              </option>
            ))}
          </select>
        </div>

        {isRecruiter ? (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Resumes{" "}
              <span className="text-gray-400 font-normal">
                (leave empty to match all)
              </span>
            </label>
            <div className="border border-gray-300 rounded-lg max-h-56 overflow-y-auto divide-y divide-gray-100">
              {loadingResumes && (
                <p className="p-3 text-sm text-gray-400">Loading resumes...</p>
              )}
              {!loadingResumes && resumes?.length === 0 && (
                <p className="p-3 text-sm text-gray-400">
                  No resumes available yet.
                </p>
              )}
              {resumes?.map((resume) => (
                <label
                  key={resume.id}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedResumeIds.includes(resume.id)}
                    onChange={() => toggleResumeSelection(resume.id)}
                    className="rounded border-gray-300"
                  />
                  {resume.originalFilename}
                </label>
              ))}
            </div>
          </div>
        ) : (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Your Resume
            </label>
            <select
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
              disabled={loadingResumes}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select your resume</option>
              {resumes?.map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.originalFilename}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          onClick={() =>
            isRecruiter
              ? bulkMutation.mutate({
                  jobDescriptionId,
                  resumeIds: selectedResumeIds.length
                    ? selectedResumeIds
                    : undefined,
                })
              : candidateMutation.mutate({ jobDescriptionId, resumeId })
          }
          disabled={
            !jobDescriptionId ||
            (!isRecruiter && !resumeId) ||
            candidateMutation.isPending ||
            bulkMutation.isPending
          }
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {candidateMutation.isPending || bulkMutation.isPending
            ? "Analyzing..."
            : isRecruiter
              ? "Run Bulk Match"
              : "Run Match"}
        </button>
      </div>

      {/* Candidate single result */}
      {!isRecruiter && singleResult && (
        <MatchResultCard result={singleResult} scoreColor={scoreColor} />
      )}

      {/* Recruiter bulk results */}
      {isRecruiter && bulkResults && bulkResults.length > 0 && (
        <div className="mt-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Ranked Results ({bulkResults.length})
          </h2>
          {bulkResults.map((result, index) => (
            <div
              key={result.id}
              className="bg-white rounded-xl border border-gray-200 p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-400">
                    #{index + 1}
                  </span>
                  <p className="font-medium text-gray-900">
                    {result.resumeFilename}
                  </p>
                </div>
                <span
                  className={`text-sm font-bold px-3 py-1 rounded-lg ${scoreColor(
                    result.score,
                  )}`}
                >
                  {result.score}%
                </span>
              </div>
              <p className="text-sm text-gray-600">{result.summary}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MatchResultCard({
  result,
  scoreColor,
}: {
  result: MatchResult;
  scoreColor: (score: number) => string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 mt-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Match Result</h2>
        <span
          className={`text-2xl font-bold px-4 py-1.5 rounded-lg ${scoreColor(
            result.score,
          )}`}
        >
          {result.score}%
        </span>
      </div>

      <p className="text-sm text-gray-700 leading-relaxed mb-6 bg-gray-50 p-4 rounded-lg">
        {result.summary}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-sm font-medium text-green-700 mb-2">Strengths</h3>
          <ul className="space-y-2">
            {result.strengths.map((s, i) => (
              <li key={i} className="text-sm text-gray-600 flex gap-2">
                <span className="text-green-500 shrink-0">✓</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-medium text-red-700 mb-2">Gaps</h3>
          <ul className="space-y-2">
            {result.gaps.map((g, i) => (
              <li key={i} className="text-sm text-gray-600 flex gap-2">
                <span className="text-red-500 shrink-0">✕</span>
                {g}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
