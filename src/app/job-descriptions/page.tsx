"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Briefcase, ArrowRight, Search } from "lucide-react";
import { getJobDescriptions } from "@/lib/api/job-descriptions";
import { useAuth } from "@/lib/auth-context";

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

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
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20"
          >
            + New Job Description
          </Link>
        )}
      </div>

      {!isRecruiter && (
        <div className="relative mb-6 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or company..."
            className="w-full border border-gray-300 rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
          />
        </div>
      )}

      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 bg-gray-100 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <Briefcase size={20} className="text-gray-400" />
          </div>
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

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4"
      >
        {filtered.map((jd) => (
          <motion.div key={jd.id} variants={item}>
            <Link
              href={`/job-descriptions/${jd.id}`}
              className="group block bg-white rounded-2xl border border-gray-200 p-5 hover:border-blue-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity" />

              <div className="flex items-start gap-4 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-sm">
                  <Briefcase size={16} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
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
                    <span className="text-xs text-gray-400 shrink-0">
                      {new Date(jd.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                    {jd.rawText}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 mt-3 group-hover:gap-1.5 transition-all">
                    View full details
                    <ArrowRight size={12} />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
