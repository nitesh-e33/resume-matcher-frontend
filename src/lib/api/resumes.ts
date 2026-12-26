import { apiClient } from "../api-client";
import { ApiResponse, BulkUploadResult, Resume } from "@/types";

export async function getResumes(): Promise<Resume[]> {
  const res = await apiClient.get<ApiResponse<Resume[]>>("/resumes");
  return res.data.data;
}

export async function getResumeById(id: string): Promise<Resume> {
  const res = await apiClient.get<ApiResponse<Resume>>(`/resumes/${id}`);
  return res.data.data;
}

export async function uploadResume(file: File): Promise<Resume> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await apiClient.post<ApiResponse<Resume>>(
    "/resumes/upload",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return res.data.data;
}

export async function uploadResumesBulk(
  files: File[],
): Promise<BulkUploadResult> {
  const formData = new FormData();
  for (const file of files) {
    formData.append("files", file);
  }

  const res = await apiClient.post<ApiResponse<BulkUploadResult>>(
    "/resumes/upload-bulk",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return res.data.data;
}

export async function deleteResume(id: string): Promise<void> {
  await apiClient.delete(`/resumes/${id}`);
}

export async function askAboutResume(
  id: string,
  question: string,
): Promise<string> {
  const res = await apiClient.post<ApiResponse<{ answer: string }>>(
    `/resumes/${id}/ask`,
    { question },
  );
  return res.data.data.answer;
}

export async function getResumeFileBlob(id: string): Promise<Blob> {
  const res = await apiClient.get<Blob>(`/resumes/${id}/file`, {
    responseType: "blob",
  });
  return res.data;
}
