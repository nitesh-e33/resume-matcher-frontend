import { apiClient } from "../api-client";
import {
  ApiResponse,
  MatchResult,
  ResumeSuggestions,
  CoverLetterResult,
  BulletRewriteResult,
  InterviewPrepResult,
  InterviewEvaluationResult,
} from "@/types";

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

export async function createExternalMatch(payload: {
  resumeId: string;
  jobDescriptionText: string;
  jobTitle?: string;
}): Promise<MatchResult> {
  const res = await apiClient.post<ApiResponse<MatchResult>>(
    "/match/external",
    payload,
  );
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

export async function analyzeMatchAuthenticity(
  id: string,
  refresh = false,
): Promise<MatchResult> {
  const res = await apiClient.post<ApiResponse<MatchResult>>(
    `/match/${id}/authenticity${refresh ? "?refresh=true" : ""}`,
  );
  return res.data.data;
}

export async function getResumeSuggestions(payload: {
  resumeId: string;
  jobDescriptionId?: string;
  jobDescriptionText?: string;
}): Promise<ResumeSuggestions> {
  const res = await apiClient.post<ApiResponse<ResumeSuggestions>>(
    "/match/suggestions",
    payload,
  );
  return res.data.data;
}

export async function generateCoverLetter(payload: {
  resumeId: string;
  jobDescriptionId?: string;
  jobDescriptionText?: string;
  tone?: string;
}): Promise<CoverLetterResult> {
  const res = await apiClient.post<ApiResponse<CoverLetterResult>>(
    "/match/cover-letter",
    payload,
  );
  return res.data.data;
}

export async function rewriteResumeBullets(payload: {
  resumeId: string;
  jobDescriptionId?: string;
  jobDescriptionText?: string;
}): Promise<BulletRewriteResult> {
  const res = await apiClient.post<ApiResponse<BulletRewriteResult>>(
    "/match/rewrite-bullets",
    payload,
  );
  return res.data.data;
}

export async function generateInterviewPrep(payload: {
  resumeId: string;
  jobDescriptionId?: string;
  jobDescriptionText?: string;
}): Promise<InterviewPrepResult> {
  const res = await apiClient.post<ApiResponse<InterviewPrepResult>>(
    "/match/interview-prep",
    payload,
  );
  return res.data.data;
}

export async function evaluateInterviewAnswer(payload: {
  jobDescriptionId?: string;
  jobDescriptionText?: string;
  question: string;
  answer: string;
}): Promise<InterviewEvaluationResult> {
  const res = await apiClient.post<ApiResponse<InterviewEvaluationResult>>(
    "/match/interview-evaluate",
    payload,
  );
  return res.data.data;
}
