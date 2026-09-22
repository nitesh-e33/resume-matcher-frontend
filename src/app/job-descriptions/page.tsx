"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getJobDescriptions } from "@/lib/api/job-descriptions";
import { useAuth } from "@/lib/auth-context";

export default function JobDescriptionsPage() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const [search, setSearch] = useState("");

  const { data: jobDescriptions, isLoading } = useQuery({
    queryKey: ["job-descriptions"],
    queryFn: getJobDescriptions,
  });

  const filtered = useMemo(() => {
    if (!jobDescriptions) return [];
    if (!search.trim()) return jobDescriptions;
    const q = search.toLowerCase();
    return jobDescriptions.filter(
      (jd) =>
        jd.title.toLowerCase().includes(q) ||
        jd.companyName?.toLowerCase().includes(q),
    );
  }, [jobDescriptions, search]);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {isRecruiter ? "My Job Descriptions" : "Browse Jobs"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {isRecruiter
              ? "Manage job descriptions used for resume matching"
              : "Find jobs and match your resume against them"}
          </p>
        </div>
        {isRecruiter && (
          <Link
            href="/job-descriptions/new"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            + New Job Description
          </Link>
        )}
      </div>

      {!isRecruiter && (
        <div className="mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or company..."
            className="w-full max-w-md border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 bg-gray-100 rounded-xl animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">
            {isRecruiter ? "No job descriptions yet." : "No jobs found."}
          </p>
          {isRecruiter && (
            <Link
              href="/job-descriptions/new"
              className="text-blue-600 text-sm font-medium mt-2 inline-block hover:underline"
            >
              Create your first one →
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-4">
        {filtered.map((jd) => (
          <Link
            key={jd.id}
            href={`/job-descriptions/${jd.id}`}
            className="block bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-300 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-medium text-gray-900 text-base">
                  {jd.title}
                </h3>
                {jd.companyName && (
                  <p className="text-sm text-blue-600 font-medium mt-0.5">
                    {jd.companyName}
                  </p>
                )}
              </div>
              <span className="text-xs text-gray-400 shrink-0 ml-4">
                {new Date(jd.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-2 line-clamp-2 leading-relaxed">
              {jd.rawText}
            </p>
            <span className="inline-block text-xs font-medium text-blue-600 mt-3">
              View full details →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
