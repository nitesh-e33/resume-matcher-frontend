import { apiClient } from "../api-client";
import { ApiResponse, MatchResult, ResumeSuggestions } from "@/types";

export async function getMatches(): Promise<MatchResult[]> {
  const res = await apiClient.get<ApiResponse<MatchResult[]>>("/match");
  return res.data.data;
}

export async function getMatchById(id: string): Promise<MatchResult> {
  const res = await apiClient.get<ApiResponse<MatchResult>>(`/match/${id}`);
  return res.data.data;
}

export async function createCandidateMatch(payload: {
  resumeId: string;
  jobDescriptionId: string;
}): Promise<MatchResult> {
  const res = await apiClient.post<ApiResponse<MatchResult>>("/match", payload);
  return res.data.data;
}

export async function createBulkMatch(payload: {
  jobDescriptionId: string;
  resumeIds?: string[];
}): Promise<MatchResult[]> {
  const res = await apiClient.post<ApiResponse<MatchResult[]>>(
    "/match/bulk",
    payload,
  );
  return res.data.data;
}

export async function deleteMatch(id: string): Promise<void> {
  await apiClient.delete(`/match/${id}`);
}

export async function getResumeSuggestions(payload: {
  resumeId: string;
  jobDescriptionId: string;
}): Promise<ResumeSuggestions> {
  const res = await apiClient.post<ApiResponse<ResumeSuggestions>>(
    "/match/suggestions",
    payload,
  );
  return res.data.data;
}
