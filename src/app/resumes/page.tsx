'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { getResumes } from '@/lib/api/resumes';

export default function ResumesPage() {
  const { data: resumes, isLoading } = useQuery({
    queryKey: ['resumes'],
    queryFn: getResumes,
  });

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Resumes</h1>
          <p className="text-sm text-gray-500 mt-1">
            Upload and manage candidate resumes
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          + Upload Resume
        </Link>
      </div>

      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && resumes?.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">No resumes uploaded yet.</p>
          <Link
            href="/resumes/new"
            className="text-blue-600 text-sm font-medium mt-2 inline-block hover:underline"
          >
            Upload your first resume →
          </Link>
        </div>
      )}

      <div className="grid gap-4">
        {resumes?.map((resume) => (
          <Link
            key={resume.id}
            href={`/resumes/${resume.id}`}
            className="block bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-300 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center text-red-600 text-xs font-semibold shrink-0">
                PDF
              </div>
              <div className="min-w-0">
                <h3 className="font-medium text-gray-900 truncate">
                  {resume.originalFilename}
                </h3>
                <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
                  {resume.textPreview}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}