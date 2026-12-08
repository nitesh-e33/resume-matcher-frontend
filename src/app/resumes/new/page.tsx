"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { UploadCloud, FileText, X } from "lucide-react";
import { uploadResume } from "@/lib/api/resumes";
import { BackLink } from "@/components/ui/MotionPrimitives";
import toast from "react-hot-toast";

export default function NewResumePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: uploadResume,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      toast.success("Resume uploaded successfully");
      router.push(`/resumes/${data.id}`);
    },
    onError: () => {
      toast.error("Failed to upload resume");
    },
  });

  const handleFileSelect = (file: File) => {
    if (file.type !== "application/pdf") {
      toast.error("Only PDF files are allowed");
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFile) {
      mutation.mutate(selectedFile);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <BackLink href="/resumes" label="Back to Resumes" />

      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Upload Resume
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload a PDF resume — we&apos;ll extract its text automatically for AI
          matching
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6"
      >
        <motion.div
          animate={{ scale: isDragging ? 1.01 : 1 }}
          transition={{ duration: 0.15 }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
            isDragging
              ? "border-indigo-500 bg-indigo-50/70"
              : selectedFile
                ? "border-emerald-300 bg-emerald-50/30"
                : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50/60"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
          />

          {selectedFile ? (
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-center text-rose-600 text-xs font-bold mb-3">
                <FileText size={20} />
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {selectedFile.name}
              </p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                {(selectedFile.size / 1024).toFixed(1)} KB · PDF Document
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 mt-3 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <X size={13} />
                Remove file
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
                <UploadCloud size={22} />
              </div>
              <p className="text-sm font-semibold text-slate-800">
                Click to browse or drag &amp; drop a PDF
              </p>
              <p className="text-xs text-slate-400 mt-1">
                PDF format only • Instant text extraction
              </p>
            </div>
          )}
        </motion.div>

        {mutation.isError && (
          <p className="text-rose-600 text-sm mt-4">
            Failed to upload resume. Please try again.
          </p>
        )}

        <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={!selectedFile || mutation.isPending}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm shadow-indigo-600/20 cursor-pointer"
          >
            {mutation.isPending ? "Uploading & Extracting..." : "Upload Resume"}
          </button>
          <Link
            href="/resumes"
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
