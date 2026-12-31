import { apiClient } from "../api-client";
import {
  ApiResponse,
  Application,
  ApplicationStatus,
  ApplyToJobPayload,
  CreateManualApplicationPayload,
  MatchResult,
  ScheduleInterviewPayload,
  UpdateOfferPayload,
  UpdateScorecardPayload,
} from "@/types";

export async function applyToJob(
  payload: ApplyToJobPayload,
): Promise<Application> {
  const res = await apiClient.post<ApiResponse<Application>>(
    "/applications",
    payload,
  );
  return res.data.data;
}

export async function addManualApplicant(
  payload: CreateManualApplicationPayload,
): Promise<Application> {
  const res = await apiClient.post<ApiResponse<Application>>(
    "/applications/manual",
    payload,
  );
  return res.data.data;
}

export async function getMyApplications(): Promise<Application[]> {
  const res = await apiClient.get<ApiResponse<Application[]>>("/applications");
  return res.data.data;
}

export async function getApplicationsForJD(
  jobDescriptionId: string,
): Promise<Application[]> {
  const res = await apiClient.get<ApiResponse<Application[]>>(
    `/applications?jobDescriptionId=${jobDescriptionId}`,
  );
  return res.data.data;
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
): Promise<Application> {
  const res = await apiClient.patch<ApiResponse<Application>>(
    `/applications/${id}/status`,
    { status },
  );
  return res.data.data;
}

export async function updateApplicationNotes(
  id: string,
  notes: string,
): Promise<Application> {
  const res = await apiClient.patch<ApiResponse<Application>>(
    `/applications/${id}/notes`,
    { notes },
  );
  return res.data.data;
}

export async function scheduleInterview(
  id: string,
  payload: ScheduleInterviewPayload,
): Promise<Application> {
  const res = await apiClient.patch<ApiResponse<Application>>(
    `/applications/${id}/interview`,
    payload,
  );
  return res.data.data;
}

export async function cancelInterview(id: string): Promise<Application> {
  const res = await apiClient.delete<ApiResponse<Application>>(
    `/applications/${id}/interview`,
  );
  return res.data.data;
}

export async function updateApplicationScorecard(
  id: string,
  payload: UpdateScorecardPayload,
): Promise<Application> {
  const res = await apiClient.patch<ApiResponse<Application>>(
    `/applications/${id}/scorecard`,
    payload,
  );
  return res.data.data;
}

export async function updateApplicationOffer(
  id: string,
  payload: UpdateOfferPayload,
): Promise<Application> {
  const res = await apiClient.patch<ApiResponse<Application>>(
    `/applications/${id}/offer`,
    payload,
  );
  return res.data.data;
}

export async function matchApplication(id: string): Promise<MatchResult> {
  const res = await apiClient.post<ApiResponse<MatchResult>>(
    `/applications/${id}/match`,
  );
  return res.data.data;
}

export async function withdrawApplication(id: string): Promise<void> {
  await apiClient.delete(`/applications/${id}`);
}
