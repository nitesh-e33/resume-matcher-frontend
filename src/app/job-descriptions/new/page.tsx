'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createJobDescription } from '@/lib/api/job-descriptions';
import toast from 'react-hot-toast';

export default function NewJobDescriptionPage() {
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const router = useRouter();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createJobDescription,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['job-descriptions'] });
      toast.success('Job description created successfully');
      router.push(`/job-descriptions/${data.id}`);
    },
    onError: () => {
      toast.error('Failed to create job description');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ title, rawText });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href="/job-descriptions"
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
      >
        ← Back to Job Descriptions
      </Link>

      <h1 className="text-2xl font-semibold text-gray-900 mb-1">
        New Job Description
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Add a job description to match resumes against
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-gray-200 p-6"
      >
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g. Senior Backend Developer"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Job Description
          </label>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            required
            minLength={20}
            rows={10}
            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Paste the full job description here..."
          />
          <p className="text-xs text-gray-400 mt-1.5">
            {rawText.length} characters (minimum 20 required)
          </p>
        </div>

        {mutation.isError && (
          <p className="text-red-600 text-sm mb-4">
            Failed to create job description. Please try again.
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {mutation.isPending ? 'Creating...' : 'Create Job Description'}
          </button>
          <Link
            href="/job-descriptions"
            className="px-5 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}