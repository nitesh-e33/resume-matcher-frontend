"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Sparkles } from "lucide-react";
import {
  createJobDescription,
  generateJobDescription,
} from "@/lib/api/job-descriptions";

export default function NewJobDescriptionPage() {
  const [title, setTitle] = useState("");
  const [rawText, setRawText] = useState("");
  const [keySkills, setKeySkills] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [showAiHelper, setShowAiHelper] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const generateMutation = useMutation({
    mutationFn: generateJobDescription,
    onSuccess: (data) => {
      setRawText(data.generatedText);
      toast.success("Draft generated — feel free to edit it");
      setShowAiHelper(false);
    },
    onError: () => toast.error("Failed to generate. Please try again."),
  });

  const mutation = useMutation({
    mutationFn: createJobDescription,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["job-descriptions"] });
      toast.success("Job description created");
      router.push(`/job-descriptions/${data.id}`);
    },
    onError: () => toast.error("Failed to create job description"),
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

      {/* AI Helper */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 p-5 mb-6">
        <button
          type="button"
          onClick={() => setShowAiHelper((prev) => !prev)}
          className="flex items-center gap-2 text-sm font-medium text-blue-700"
        >
          <Sparkles size={16} />
          Generate description with AI
        </button>

        {showAiHelper && (
          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Job Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Backend Developer"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Key Skills / Requirements
              </label>
              <input
                type="text"
                value={keySkills}
                onChange={(e) => setKeySkills(e.target.value)}
                placeholder="e.g. Node.js, PostgreSQL, REST APIs, 3+ years"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Experience Level (optional)
              </label>
              <input
                type="text"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                placeholder="e.g. Mid-level, 3-5 years"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                generateMutation.mutate({ title, keySkills, experienceLevel })
              }
              disabled={!title || !keySkills || generateMutation.isPending}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <Sparkles size={14} />
              {generateMutation.isPending ? "Generating..." : "Generate Draft"}
            </button>
          </div>
        )}
      </div>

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
            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Paste the full job description here, or generate one with AI above..."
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
            {mutation.isPending ? "Creating..." : "Create Job Description"}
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
