import { apiClient } from "../api-client";
import { ApiResponse, JobDescription } from "@/types";

export interface JobDescriptionPayload {
  title: string;
  rawText: string;
  companyName?: string;
  location?: string;
  workMode?: string;
  employmentType?: string;
  experienceLevel?: string;
  salaryRange?: string;
  isOpen?: boolean;
}

export async function getJobDescriptions(): Promise<JobDescription[]> {
  const res =
    await apiClient.get<ApiResponse<JobDescription[]>>("/job-descriptions");
  return res.data.data;
}

export async function getSavedJobs(): Promise<JobDescription[]> {
  const res = await apiClient.get<ApiResponse<JobDescription[]>>(
    "/job-descriptions/saved",
  );
  return res.data.data;
}

export async function toggleJobBookmark(
  id: string,
): Promise<{ saved: boolean }> {
  const res = await apiClient.post<ApiResponse<{ saved: boolean }>>(
    `/job-descriptions/${id}/bookmark`,
  );
  return res.data.data;
}

export async function getJobDescriptionById(
  id: string,
): Promise<JobDescription> {
  const res = await apiClient.get<ApiResponse<JobDescription>>(
    `/job-descriptions/${id}`,
  );
  return res.data.data;
}

export async function createJobDescription(
  payload: JobDescriptionPayload,
): Promise<JobDescription> {
  const res = await apiClient.post<ApiResponse<JobDescription>>(
    "/job-descriptions",
    payload,
  );
  return res.data.data;
}

export async function updateJobDescription(
  id: string,
  payload: Partial<JobDescriptionPayload>,
): Promise<JobDescription> {
  const res = await apiClient.patch<ApiResponse<JobDescription>>(
    `/job-descriptions/${id}`,
    payload,
  );
  return res.data.data;
}

export async function deleteJobDescription(id: string): Promise<void> {
  await apiClient.delete(`/job-descriptions/${id}`);
}

export async function generateJobDescription(payload: {
  title: string;
  keySkills: string;
  experienceLevel?: string;
}): Promise<{ generatedText: string }> {
  const res = await apiClient.post<ApiResponse<{ generatedText: string }>>(
    "/job-descriptions/generate",
    payload,
  );
  return res.data.data;
}
