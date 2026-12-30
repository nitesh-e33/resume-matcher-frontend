import axios from "axios";
import type {
  ApiResponse,
  JobDescription,
  PaginatedResponse,
  PublicMatchPreview,
} from "@/types";

const publicClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

export async function getPublicJobs(params: {
  page?: number;
  limit?: number;
  search?: string;
  workMode?: string;
}): Promise<PaginatedResponse<JobDescription>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.search?.trim()) searchParams.set("search", params.search.trim());
  if (params.workMode && params.workMode !== "all") {
    searchParams.set("workMode", params.workMode);
  }

  const res = await publicClient.get<
    ApiResponse<PaginatedResponse<JobDescription>>
  >(`/public/jobs?${searchParams.toString()}`);
  return res.data.data;
}

export async function getPublicJobById(id: string): Promise<JobDescription> {
  const res = await publicClient.get<ApiResponse<JobDescription>>(
    `/public/jobs/${id}`,
  );
  return res.data.data;
}

export async function previewPublicMatch(
  file: File,
  jobDescriptionId: string,
): Promise<PublicMatchPreview> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("jobDescriptionId", jobDescriptionId);

  const res = await publicClient.post<ApiResponse<PublicMatchPreview>>(
    "/public/match/preview",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return res.data.data;
}
