'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadResume } from '@/lib/api/resumes';
import toast from 'react-hot-toast';

export default function NewResumePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: uploadResume,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume uploaded successfully');
      router.push(`/resumes/${data.id}`);
    },
    onError: () => {
      toast.error('Failed to upload resume');
    },
  });

  const handleFileSelect = (file: File) => {
    if (file.type !== 'application/pdf') {
      alert('Only PDF files are allowed');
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
      <Link
        href="/resumes"
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
      >
        ← Back to Resumes
      </Link>

      <h1 className="text-2xl font-semibold text-gray-900 mb-1">
        Upload Resume
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Upload a PDF resume to extract and store its content
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-gray-200 p-6"
      >
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors ${
            isDragging
              ? 'border-blue-400 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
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
            <div>
              <div className="w-12 h-12 rounded-lg bg-red-50 flex items-center justify-center text-red-600 text-xs font-semibold mx-auto mb-3">
                PDF
              </div>
              <p className="text-sm font-medium text-gray-900">
                {selectedFile.name}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                }}
                className="text-xs text-red-600 hover:underline mt-2"
              >
                Remove
              </button>
            </div>
          ) : (
            <div>
              <p className="text-sm font-medium text-gray-700">
                Click to browse or drag a PDF here
              </p>
              <p className="text-xs text-gray-400 mt-1">
                PDF files only
              </p>
            </div>
          )}
        </div>

        {mutation.isError && (
          <p className="text-red-600 text-sm mt-4">
            Failed to upload resume. Please try again.
          </p>
        )}

        <div className="flex gap-3 mt-6">
          <button
            type="submit"
            disabled={!selectedFile || mutation.isPending}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {mutation.isPending ? 'Uploading...' : 'Upload Resume'}
          </button>
          <Link
            href="/resumes"
            className="px-5 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}