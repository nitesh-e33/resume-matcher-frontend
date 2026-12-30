"use client";

import { useState } from "react";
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
import { Pagination } from "@/components/ui/Pagination";

const PAGE_SIZE = 10;

export default function ResumesPage() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const [page, setPage] = useState(1);

  const { data: resumes, isLoading } = useQuery({
    queryKey: ["resumes"],
    queryFn: getResumes,
  });

  const allResumes = resumes ?? [];
  const totalPages = Math.max(1, Math.ceil(allResumes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedResumes = allResumes.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {isRecruiter ? "Resumes" : "My Resumes"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isRecruiter
              ? "Only resumes you uploaded or received from applicants on your jobs"
              : "Upload and manage your PDF resumes for matching and applying"}
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
        >
          <Plus size={16} />
          {isRecruiter ? "Upload Resumes" : "Upload Resume"}
        </Link>
      </div>

      {isLoading && <SkeletonList count={4} />}

      {!isLoading && resumes?.length === 0 && (
        <EmptyState
          icon={FileUser}
          title={
            isRecruiter ? "No resumes available yet" : "No resumes uploaded yet"
          }
          description={
            isRecruiter
              ? "Upload candidate resumes in bulk (up to 20 PDFs) or wait for candidates to apply to your jobs."
              : "Upload a PDF resume to extract text, run AI matches, and apply to jobs."
          }
          actionLabel={isRecruiter ? "Bulk Upload Resumes" : "Upload First Resume"}
          actionHref="/resumes/new"
        />
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid gap-3.5"
      >
        {paginatedResumes.map((resume) => {
          const isOwnUpload = resume.uploadedById === user?.id;
          return (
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
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900 truncate group-hover:text-indigo-700 transition-colors">
                        {resume.originalFilename}
                      </h3>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 border border-rose-200/70 shrink-0">
                        PDF
                      </span>
                      {isRecruiter && (
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                            isOwnUpload
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200/80"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                          }`}
                        >
                          {isOwnUpload ? "Uploaded by You" : "Applicant"}
                        </span>
                      )}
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
          );
        })}
      </motion.div>

      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={allResumes.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  );
}
