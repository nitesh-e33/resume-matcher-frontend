"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getJobDescriptionById,
  updateJobDescription,
} from "@/lib/api/job-descriptions";
import { BackLink, SkeletonList } from "@/components/ui/MotionPrimitives";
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
      queryClient.invalidateQueries({ queryKey: ["job-descriptions"] });
      queryClient.invalidateQueries({ queryKey: ["job-descriptions", id] });
      toast.success("Job description updated");
      router.push(`/job-descriptions/${id}`);
    },
    onError: () => {
      toast.error("Failed to update job description");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <SkeletonList count={2} height="h-32" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <BackLink href={`/job-descriptions/${id}`} label="Back to Job" />

      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Edit Job Description
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Update the role title or full description
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-5"
      >
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Role Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Job Description
            </label>
            <span className="text-xs text-slate-400 tabular-nums">
              {rawText.length} chars
            </span>
          </div>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            required
            minLength={20}
            rows={11}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-y leading-relaxed"
          />
        </div>

        {mutation.isError && (
          <p className="text-rose-600 text-sm">
            Failed to update. Please try again.
          </p>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm shadow-indigo-600/20 cursor-pointer"
          >
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </button>
          <Link
            href={`/job-descriptions/${id}`}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
