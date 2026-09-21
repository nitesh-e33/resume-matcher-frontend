'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getJobDescriptions } from '@/lib/api/job-descriptions';
import { getResumes } from '@/lib/api/resumes';
import { createMatch } from '@/lib/api/match';
import toast from 'react-hot-toast';

export default function MatchPage() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [jobDescriptionId, setJobDescriptionId] = useState(
    searchParams.get('jobDescriptionId') ?? '',
  );
  const [resumeId, setResumeId] = useState(
    searchParams.get('resumeId') ?? '',
  );

  const { data: jobDescriptions, isLoading: loadingJDs } = useQuery({
    queryKey: ['job-descriptions'],
    queryFn: getJobDescriptions,
  });

  const { data: resumes, isLoading: loadingResumes } = useQuery({
    queryKey: ['resumes'],
    queryFn: getResumes,
  });

    const mutation = useMutation({
      mutationFn: createMatch,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['match'] });
        toast.success('Match analysis complete');
      },
      onError: () => {
        toast.error('Failed to run match. Please try again.');
      },
    });

  const handleMatch = () => {
    if (!jobDescriptionId || !resumeId) return;
    mutation.mutate({ jobDescriptionId, resumeId });
  };

  const result = mutation.data;

  const scoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600 bg-green-50';
    if (score >= 50) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">
        Match Resume to Job
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Select a job description and a resume to get an AI-powered match score
      </p>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Job Description
            </label>
            <select
              value={jobDescriptionId}
              onChange={(e) => setJobDescriptionId(e.target.value)}
              disabled={loadingJDs}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a job description</option>
              {jobDescriptions?.map((jd) => (
                <option key={jd.id} value={jd.id}>
                  {jd.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Resume
            </label>
            <select
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
              disabled={loadingResumes}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a resume</option>
              {resumes?.map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.originalFilename}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleMatch}
          disabled={!jobDescriptionId || !resumeId || mutation.isPending}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {mutation.isPending ? 'Analyzing...' : 'Run Match'}
        </button>

        {mutation.isError && (
          <p className="text-red-600 text-sm mt-4">
            Failed to run match. Please try again.
          </p>
        )}
      </div>

      {/* Result */}
      {result && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mt-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Match Result
            </h2>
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
              <h3 className="text-sm font-medium text-green-700 mb-2 flex items-center gap-1.5">
                Strengths
              </h3>
              <ul className="space-y-2">
                {result.strengths.map((s, i) => (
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
              <h3 className="text-sm font-medium text-red-700 mb-2 flex items-center gap-1.5">
                Gaps
              </h3>
              <ul className="space-y-2">
                {result.gaps.map((g, i) => (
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
        </div>
      )}
    </div>
  );
}