"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getJobDescriptionById,
  updateJobDescription,
} from "@/lib/api/job-descriptions";
import toast from "react-hot-toast";

export default function EditJobDescriptionPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [rawText, setRawText] = useState("");

  const { data: jd, isLoading } = useQuery({
    queryKey: ["job-descriptions", id],
    queryFn: () => getJobDescriptionById(id),
    enabled: !!id,
  });

  useEffect(() => {
    if (jd) {
      setTitle(jd.title);
      setRawText(jd.rawText);
    }
  }, [jd]);

  const mutation = useMutation({
    mutationFn: () => updateJobDescription(id, { title, rawText }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-descriptions'] });
      queryClient.invalidateQueries({ queryKey: ['job-descriptions', id] });
      toast.success('Job description updated');
      router.push(`/job-descriptions/${id}`);
    },
    onError: () => {
      toast.error('Failed to update job description');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate();
  };

  if (isLoading) {
    return <div className="max-w-2xl mx-auto text-gray-500">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href={`/job-descriptions/${id}`}
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
      >
        ← Back
      </Link>

      <h1 className="text-2xl font-semibold text-gray-900 mb-1">
        Edit Job Description
      </h1>
      <p className="text-sm text-gray-500 mb-6">Update the job details</p>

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
            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        {mutation.isError && (
          <p className="text-red-600 text-sm mb-4">
            Failed to update. Please try again.
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </button>
          <Link
            href={`/job-descriptions/${id}`}
            className="px-5 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
