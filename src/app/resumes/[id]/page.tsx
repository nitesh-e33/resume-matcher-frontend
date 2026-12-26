"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { getResumeById, getResumeFileBlob, deleteResume, askAboutResume } from "@/lib/api/resumes";
import { useAuth } from "@/lib/auth-context";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { BackLink, SkeletonList } from "@/components/ui/MotionPrimitives";
import toast from "react-hot-toast";
import {
  MessageCircleQuestion,
  Send,
  Eye,
  EyeOff,
  Download,
  Trash2,
  Sparkles,
  FileText,
} from "lucide-react";

export default function ResumeDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [showConfirm, setShowConfirm] = useState(false);
  const [showPdf, setShowPdf] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [question, setQuestion] = useState("");
  const [qaHistory, setQaHistory] = useState<
    { question: string; answer: string }[]
  >([]);

  const askMutation = useMutation({
    mutationFn: (q: string) => askAboutResume(id, q),
    onSuccess: (answer, q) => {
      setQaHistory((prev) => [...prev, { question: q, answer }]);
      setQuestion("");
    },
    onError: () => toast.error("Failed to get an answer. Please try again."),
  });

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    askMutation.mutate(question);
  };

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await queryClient.cancelQueries({ queryKey: ["resumes", id] });
      return deleteResume(id);
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["resumes", id] });
      queryClient.invalidateQueries({ queryKey: ["resumes"], exact: true });
      toast.success("Resume deleted");
      router.push("/resumes");
    },
    onError: () => {
      toast.error("Failed to delete resume");
    },
  });

  const {
    data: resume,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["resumes", id],
    queryFn: () => getResumeById(id),
    enabled: !!id && !deleteMutation.isPending && !deleteMutation.isSuccess,
  });

  const handleTogglePdf = async () => {
    if (showPdf) {
      setShowPdf(false);
      return;
    }
    setShowPdf(true);
    if (pdfBlobUrl || isPdfLoading) return;
    setIsPdfLoading(true);
    setPdfError(false);
    try {
      const blob = await getResumeFileBlob(id);
      setPdfBlobUrl(URL.createObjectURL(blob));
    } catch {
      setPdfError(true);
    } finally {
      setIsPdfLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (pdfBlobUrl) {
        URL.revokeObjectURL(pdfBlobUrl);
      }
    };
  }, [pdfBlobUrl]);

  const handleDownload = async () => {
    if (!resume) return;
    setIsDownloading(true);
    try {
      let url = pdfBlobUrl;
      let shouldRevoke = false;
      if (!url) {
        const blob = await getResumeFileBlob(id);
        url = URL.createObjectURL(blob);
        shouldRevoke = true;
      }
      const link = document.createElement("a");
      link.href = url;
      link.download = resume.originalFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (shouldRevoke) {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      toast.error("Failed to download resume PDF");
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto">
        <SkeletonList count={2} height="h-36" />
      </div>
    );
  }

  if (isError || !resume) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-rose-200 p-8 text-center">
        <p className="text-rose-600 font-medium">Resume not found.</p>
        <div className="mt-4">
          <BackLink href="/resumes" label="Back to Resumes" />
        </div>
      </div>
    );
  }

  const canDelete =
    user?.role === "candidate" || resume.uploadedById === user?.id;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <BackLink href="/resumes" label="Back to Resumes" />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-center text-rose-600 shrink-0">
                <FileText size={20} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                  PDF Resume
                </span>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 break-all mt-1">
                  {resume.originalFilename}
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTogglePdf}
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80 hover:bg-indigo-100/70 transition-colors cursor-pointer"
            >
              {showPdf ? <EyeOff size={15} /> : <Eye size={15} />}
              {showPdf ? "Hide PDF" : "View PDF"}
            </button>
          </div>

          {/* Embedded PDF Viewer */}
          <AnimatePresence>
            {showPdf && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-100">
                  {isPdfLoading ? (
                    <div className="w-full h-[580px] flex items-center justify-center text-sm text-slate-500">
                      Loading PDF...
                    </div>
                  ) : pdfError || !pdfBlobUrl ? (
                    <div className="w-full h-[200px] flex items-center justify-center text-sm text-rose-600">
                      Failed to load PDF preview.
                    </div>
                  ) : (
                    <iframe
                      src={pdfBlobUrl}
                      className="w-full h-[580px]"
                      title={resume.originalFilename}
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Extracted Text */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Extracted Text Preview
            </h2>
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50/80 border border-slate-200/70 rounded-xl p-5 max-h-80 overflow-y-auto">
              {resume.textPreview}
            </div>
          </div>

          {/* AI Resume Q&A */}
          <div className="border-t border-slate-100 pt-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
                <MessageCircleQuestion size={15} />
              </span>
              Ask AI About This Resume
            </h2>

            {qaHistory.length > 0 && (
              <div className="space-y-3.5 mb-4">
                {qaHistory.map((qa, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2"
                  >
                    <div className="flex justify-end">
                      <div className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-2xl rounded-tr-sm max-w-[85%] shadow-xs">
                        {qa.question}
                      </div>
                    </div>
                    <div className="flex justify-start">
                      <div className="bg-slate-50 border border-slate-200/80 text-slate-700 text-sm px-4 py-3 rounded-2xl rounded-tl-sm max-w-[90%] leading-relaxed">
                        {qa.answer}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            <form onSubmit={handleAsk} className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. Does this candidate have AWS experience?"
                className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              <button
                type="submit"
                disabled={!question.trim() || askMutation.isPending}
                className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Send size={14} />
                {askMutation.isPending ? "Asking..." : "Ask"}
              </button>
            </form>
          </div>

          {/* Action Bar */}
          <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
            <Link
              href={`/match?resumeId=${resume.id}`}
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
            >
              <Sparkles size={15} />
              Match with a Job Description
            </Link>
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Download size={14} />
              {isDownloading ? "Downloading..." : "Download"}
            </button>
            {canDelete && (
              <button
                type="button"
                onClick={() => setShowConfirm(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-600 border border-rose-200 hover:bg-rose-50 transition-colors ml-auto cursor-pointer"
              >
                <Trash2 size={14} />
                Delete
              </button>
            )}
          </div>
        </motion.div>
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        title="Delete Resume"
        message={`Are you sure you want to delete "${resume.originalFilename}"? This action cannot be undone.`}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setShowConfirm(false)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
