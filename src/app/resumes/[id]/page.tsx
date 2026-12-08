"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getResumeById, deleteResume, askAboutResume } from "@/lib/api/resumes";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { toast } from "react-hot-toast/headless";
import { MessageCircleQuestion, Send } from "lucide-react";

export default function ResumeDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showConfirm, setShowConfirm] = useState(false);
  const [showPdf, setShowPdf] = useState(false);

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

  if (isLoading) {
    return <div className="max-w-3xl mx-auto text-gray-500">Loading...</div>;
  }

  if (isError || !resume) {
    return (
      <div className="max-w-3xl mx-auto text-red-600">Resume not found.</div>
    );
  }

  const pdfUrl = `${process.env.NEXT_PUBLIC_API_URL}/resumes/${id}/file`;

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        href="/resumes"
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
      >
        ← Back to Resumes
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-lg bg-red-50 flex items-center justify-center text-red-600 text-xs font-semibold shrink-0">
              PDF
            </div>
            <h1 className="text-xl font-semibold text-gray-900 break-all">
              {resume.originalFilename}
            </h1>
          </div>
          <button
            onClick={() => setShowPdf((prev) => !prev)}
            className="shrink-0 px-4 py-2 rounded-lg text-sm font-medium text-blue-600 border border-blue-200 hover:bg-blue-50 transition-colors"
          >
            {showPdf ? "Hide PDF" : "View PDF"}
          </button>
        </div>

        {showPdf && (
          <div className="mb-6 border border-gray-200 rounded-lg overflow-hidden">
            <iframe
              src={pdfUrl}
              className="w-full h-[600px]"
              title={resume.originalFilename}
            />
          </div>
        )}

        <div className="border-t border-gray-100 pt-6">
          <h2 className="text-sm font-medium text-gray-700 mb-2">
            Extracted Text Preview
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
            {resume.textPreview}
          </p>
        </div>

        <div className="border-t border-gray-100 pt-6 mt-6">
          <h2 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <MessageCircleQuestion size={16} className="text-blue-500" />
            Ask About This Resume
          </h2>

          {qaHistory.length > 0 && (
            <div className="space-y-4 mb-4">
              {qaHistory.map((qa, i) => (
                <div key={i}>
                  <p className="text-sm font-medium text-gray-900 mb-1.5">
                    {qa.question}
                  </p>
                  <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg">
                    {qa.answer}
                  </p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAsk} className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Does this candidate have AWS experience?"
              className="flex-1 border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={!question.trim() || askMutation.isPending}
              className="bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-1.5"
            >
              <Send size={14} />
              {askMutation.isPending ? "Asking..." : "Ask"}
            </button>
          </form>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 flex gap-3">
          <Link
            href={`/match?resumeId=${resume.id}`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Match with a Job Description
          </Link>
          <a
            href={pdfUrl}
            download={resume.originalFilename}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            Download
          </a>
          <button
            onClick={() => setShowConfirm(true)}
            className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
        </div>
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
