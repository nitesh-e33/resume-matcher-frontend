'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getResumeById } from '@/lib/api/resumes';

export default function ResumeDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data: resume, isLoading, isError } = useQuery({
    queryKey: ['resumes', id],
    queryFn: () => getResumeById(id),
    enabled: !!id,
  });

  if (isLoading) {
    return <div className="max-w-3xl mx-auto text-gray-500">Loading...</div>;
  }

  if (isError || !resume) {
    return (
      <div className="max-w-3xl mx-auto text-red-600">
        Resume not found.
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        href="/resumes"
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
      >
        ← Back to Resumes
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-lg bg-red-50 flex items-center justify-center text-red-600 text-xs font-semibold shrink-0">
            PDF
          </div>
          <h1 className="text-xl font-semibold text-gray-900 break-all">
            {resume.originalFilename}
          </h1>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <h2 className="text-sm font-medium text-gray-700 mb-2">
            Extracted Text Preview
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
            {resume.textPreview}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <Link
            href={`/match?resumeId=${resume.id}`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Match with a Job Description
          </Link>
        </div>
      </div>
    </div>
  );
}