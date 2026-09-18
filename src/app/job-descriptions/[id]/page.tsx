'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getJobDescriptionById } from '@/lib/api/job-descriptions';

export default function JobDescriptionDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data: jd, isLoading, isError } = useQuery({
    queryKey: ['job-descriptions', id],
    queryFn: () => getJobDescriptionById(id),
    enabled: !!id, // id milne tak query trigger nahi hogi
  });

  if (isLoading) {
    return <div className="max-w-3xl mx-auto text-gray-500">Loading...</div>;
  }

  if (isError || !jd) {
    return (
      <div className="max-w-3xl mx-auto text-red-600">
        Job description not found.
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        href="/job-descriptions"
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
      >
        ← Back to Job Descriptions
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="flex items-start justify-between mb-1">
          <h1 className="text-2xl font-semibold text-gray-900">
            {jd.title}
          </h1>
        </div>
        <p className="text-sm text-gray-400 mb-6">
          Created on{' '}
          {new Date(jd.createdAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>

        <div className="border-t border-gray-100 pt-6">
          <h2 className="text-sm font-medium text-gray-700 mb-2">
            Full Description
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
            {jd.rawText}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 flex gap-3">
          <Link
            href={`/match?jobDescriptionId=${jd.id}`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Match with a Resume
          </Link>
          <button
            disabled
            title="Coming soon"
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 border border-gray-200 cursor-not-allowed"
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}