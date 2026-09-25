import { apiClient } from "../api-client";
import { ApiResponse, JobDescription } from "@/types";

export async function getJobDescriptions(): Promise<JobDescription[]> {
  const res =
    await apiClient.get<ApiResponse<JobDescription[]>>("/job-descriptions");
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

export async function createJobDescription(payload: {
  title: string;
  rawText: string;
}): Promise<JobDescription> {
  const res = await apiClient.post<ApiResponse<JobDescription>>(
    "/job-descriptions",
    payload,
  );
  return res.data.data;
}

export async function updateJobDescription(
  id: string,
  payload: { title?: string; rawText?: string },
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
    '/job-descriptions/generate',
    payload,
  );
  return res.data.data;
}
