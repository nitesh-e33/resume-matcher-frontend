"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { FileUser, ArrowRight } from "lucide-react";
import { getResumes } from "@/lib/api/resumes";
import { useAuth } from "@/lib/auth-context";

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

export default function ResumesPage() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";

  const { data: resumes, isLoading } = useQuery({
    queryKey: ["resumes"],
    queryFn: getResumes,
  });

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {isRecruiter ? "Candidate Resumes" : "My Resumes"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {isRecruiter
              ? "Browse resumes, ask questions, and evaluate candidates"
              : "Upload and manage your resumes"}
          </p>
        </div>
        {!isRecruiter && (
          <Link
            href="/resumes/new"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20"
          >
            + Upload Resume
          </Link>
        )}
      </div>

      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-gray-100 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading && resumes?.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <FileUser size={20} className="text-gray-400" />
          </div>
          <p className="text-gray-500">
            {isRecruiter
              ? "No candidate resumes available yet."
              : "No resumes uploaded yet."}
          </p>
          {!isRecruiter && (
            <Link
              href="/resumes/new"
              className="text-blue-600 text-sm font-medium mt-2 inline-block hover:underline"
            >
              Upload your first resume →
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
        {resumes?.map((resume) => (
          <motion.div key={resume.id} variants={item}>
            <Link
              href={`/resumes/${resume.id}`}
              className="group block bg-white rounded-2xl border border-gray-200 p-5 hover:border-purple-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity" />

              <div className="flex items-center gap-4 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shrink-0 shadow-sm">
                  <FileUser size={16} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">
                    {resume.originalFilename}
                  </h3>
                  <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
                    {resume.textPreview}
                  </p>
                </div>
                <ArrowRight
                  size={16}
                  className="text-gray-300 group-hover:text-purple-500 group-hover:translate-x-1 transition-all shrink-0"
                />
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
