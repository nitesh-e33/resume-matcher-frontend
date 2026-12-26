"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  XCircle,
  Loader2,
  Sparkles,
} from "lucide-react";
import { uploadResume } from "@/lib/api/resumes";
import { useAuth } from "@/lib/auth-context";
import { BackLink } from "@/components/ui/MotionPrimitives";
import toast from "react-hot-toast";

const MAX_FILE_BYTES = 4.5 * 1024 * 1024;
const MAX_BULK_FILES = 20;

interface QueueItem {
  key: string;
  file: File;
  status: "pending" | "uploading" | "done" | "error";
  uploadedId?: string;
  error?: string;
}

export default function NewResumePage() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  const singleMutation = useMutation({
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

  const validatePdf = (file: File): string | null => {
    if (file.type !== "application/pdf") return "Only PDF files are allowed";
    if (file.size > MAX_FILE_BYTES) return "File exceeds 4.5 MB limit";
    return null;
  };

  const addFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (!isRecruiter) {
      const file = incoming[0];
      if (!file) return;
      const err = validatePdf(file);
      if (err) {
        toast.error(err);
        return;
      }
      setSelectedFile(file);
      return;
    }

    const validItems: QueueItem[] = [];
    for (const file of incoming) {
      const err = validatePdf(file);
      if (err) {
        toast.error(`${file.name}: ${err}`);
        continue;
      }
      validItems.push({
        key: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,
        file,
        status: "pending",
      });
    }

    if (validItems.length === 0) return;

    setQueue((prev) => {
      const merged = [...prev, ...validItems];
      if (merged.length > MAX_BULK_FILES) {
        toast.error(`Maximum ${MAX_BULK_FILES} resumes can be queued at once`);
        return merged.slice(0, MAX_BULK_FILES);
      }
      return merged;
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveQueued = (key: string) => {
    setQueue((prev) => prev.filter((item) => item.key !== key));
  };

  // Upload sequentially so each request stays well under serverless 4.5 MB body limits
  const handleBulkUpload = async () => {
    const pendingItems = queue.filter(
      (item) => item.status === "pending" || item.status === "error",
    );
    if (pendingItems.length === 0) return;

    setIsBulkUploading(true);
    let successCount = 0;
    let failCount = 0;

    for (const item of pendingItems) {
      setQueue((prev) =>
        prev.map((q) =>
          q.key === item.key ? { ...q, status: "uploading", error: undefined } : q,
        ),
      );
      try {
        const uploaded = await uploadResume(item.file);
        successCount++;
        setQueue((prev) =>
          prev.map((q) =>
            q.key === item.key
              ? { ...q, status: "done", uploadedId: uploaded.id }
              : q,
          ),
        );
      } catch {
        failCount++;
        setQueue((prev) =>
          prev.map((q) =>
            q.key === item.key
              ? { ...q, status: "error", error: "Upload or PDF parsing failed" }
              : q,
          ),
        );
      }
    }

    setIsBulkUploading(false);
    queryClient.invalidateQueries({ queryKey: ["resumes"] });

    if (successCount > 0 && failCount === 0) {
      toast.success(
        `${successCount} resume${successCount > 1 ? "s" : ""} uploaded!`,
      );
    } else if (successCount > 0) {
      toast.success(
        `${successCount} uploaded, ${failCount} failed. Check the list below.`,
      );
    } else {
      toast.error("All uploads failed. Please try again.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRecruiter) {
      void handleBulkUpload();
      return;
    }
    if (selectedFile) {
      singleMutation.mutate(selectedFile);
    }
  };

  const uploadedIds = queue
    .filter((q) => q.status === "done" && q.uploadedId)
    .map((q) => q.uploadedId as string);
  const pendingCount = queue.filter(
    (q) => q.status === "pending" || q.status === "error",
  ).length;

  return (
    <div className="max-w-2xl mx-auto">
      <BackLink href="/resumes" label="Back to Resumes" />

      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {isRecruiter ? "Bulk Upload Resumes" : "Upload Resume"}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isRecruiter
            ? `Upload up to ${MAX_BULK_FILES} PDF resumes at once (max 4.5 MB each) and match them directly against your job descriptions.`
            : "Upload a PDF resume (max 4.5 MB) — we'll extract its text automatically for AI matching."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-5"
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
          className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center cursor-pointer transition-all ${
            isDragging
              ? "border-indigo-500 bg-indigo-50/70"
              : (!isRecruiter && selectedFile) || (isRecruiter && queue.length > 0)
                ? "border-emerald-300 bg-emerald-50/20"
                : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50/60"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            multiple={isRecruiter}
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                addFiles(e.target.files);
                e.target.value = "";
              }
            }}
          />

          {!isRecruiter && selectedFile ? (
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-center text-rose-600 mb-3">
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
                {isRecruiter
                  ? "Click to select or drag & drop multiple PDFs"
                  : "Click to browse or drag & drop a PDF"}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {isRecruiter
                  ? `Up to ${MAX_BULK_FILES} PDFs • 4.5 MB max each • Private to your recruiter account`
                  : "PDF format only • 4.5 MB max • Instant text extraction"}
              </p>
            </div>
          )}
        </motion.div>

        {/* Recruiter Bulk Upload Queue */}
        {isRecruiter && queue.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold uppercase tracking-wider">
                Upload Queue ({queue.length})
              </span>
              <span className="tabular-nums">
                {uploadedIds.length}/{queue.length} uploaded
              </span>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/40">
              {queue.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.status === "done" ? (
                      <CheckCircle2
                        size={16}
                        className="text-emerald-600 shrink-0"
                      />
                    ) : item.status === "error" ? (
                      <XCircle size={16} className="text-rose-500 shrink-0" />
                    ) : item.status === "uploading" ? (
                      <Loader2
                        size={16}
                        className="text-indigo-600 animate-spin shrink-0"
                      />
                    ) : (
                      <FileText size={16} className="text-slate-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {item.file.name}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {(item.file.size / 1024).toFixed(1)} KB
                        {item.status === "uploading" && " · Extracting text..."}
                        {item.status === "done" && " · Uploaded"}
                        {item.status === "error" &&
                          ` · ${item.error ?? "Failed"}`}
                      </p>
                    </div>
                  </div>
                  {item.status !== "uploading" && item.status !== "done" && (
                    <button
                      type="button"
                      onClick={() => handleRemoveQueued(item.key)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      aria-label="Remove file"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {!isRecruiter && singleMutation.isError && (
          <p className="text-rose-600 text-sm">
            Failed to upload resume. Please try again.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
          {isRecruiter ? (
            <>
              {pendingCount > 0 && (
                <button
                  type="submit"
                  disabled={isBulkUploading}
                  className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm shadow-indigo-600/20 cursor-pointer"
                >
                  {isBulkUploading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <UploadCloud size={15} />
                      Upload {pendingCount} Resume{pendingCount > 1 ? "s" : ""}
                    </>
                  )}
                </button>
              )}

              {uploadedIds.length > 0 && !isBulkUploading && (
                <Link
                  href={`/match?resumeIds=${uploadedIds.join(",")}`}
                  className="inline-flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-600/20"
                >
                  <Sparkles size={15} />
                  Match {uploadedIds.length} Resume
                  {uploadedIds.length > 1 ? "s" : ""} with a JD
                </Link>
              )}
            </>
          ) : (
            <button
              type="submit"
              disabled={!selectedFile || singleMutation.isPending}
              className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm shadow-indigo-600/20 cursor-pointer"
            >
              {singleMutation.isPending
                ? "Uploading & Extracting..."
                : "Upload Resume"}
            </button>
          )}

          <Link
            href="/resumes"
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
          >
            {uploadedIds.length > 0 && isRecruiter ? "View All Resumes" : "Cancel"}
          </Link>
        </div>
      </form>
    </div>
  );
}
