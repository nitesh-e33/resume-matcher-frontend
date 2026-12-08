"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { FileUser, ArrowRight, Plus, FileText } from "lucide-react";
import { getResumes } from "@/lib/api/resumes";
import { useAuth } from "@/lib/auth-context";
import {
  EmptyState,
  SkeletonList,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";

export default function ResumesPage() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";

  const { data: resumes, isLoading } = useQuery({
    queryKey: ["resumes"],
    queryFn: getResumes,
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {isRecruiter ? "Candidate Resumes" : "My Resumes"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isRecruiter
              ? "Inspect parsed resumes, ask AI questions, and evaluate candidates"
              : "Upload and manage your PDF resumes for matching and applying"}
          </p>
        </div>
        {!isRecruiter && (
          <Link
            href="/resumes/new"
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
          >
            <Plus size={16} />
            Upload Resume
          </Link>
        )}
      </div>

      {isLoading && <SkeletonList count={4} />}

      {!isLoading && resumes?.length === 0 && (
        <EmptyState
          icon={FileUser}
          title={
            isRecruiter
              ? "No candidate resumes available yet"
              : "No resumes uploaded yet"
          }
          description={
            isRecruiter
              ? "Candidate resumes will appear here once candidates upload them or apply."
              : "Upload a PDF resume to extract text, run AI matches, and apply to jobs."
          }
          actionLabel={!isRecruiter ? "Upload First Resume" : undefined}
          actionHref={!isRecruiter ? "/resumes/new" : undefined}
        />
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid gap-3.5"
      >
        {resumes?.map((resume) => (
          <motion.div key={resume.id} variants={fadeUpItem}>
            <Link
              href={`/resumes/${resume.id}`}
              className="group flex items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-indigo-200 hover:shadow-md hover:shadow-slate-900/[0.04] hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-violet-50 border border-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                  <FileText size={18} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900 truncate group-hover:text-indigo-700 transition-colors">
                      {resume.originalFilename}
                    </h3>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 border border-rose-200/70 shrink-0">
                      PDF
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                    {resume.textPreview}
                  </p>
                </div>
              </div>

              <ArrowRight
                size={16}
                className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all shrink-0"
              />
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
