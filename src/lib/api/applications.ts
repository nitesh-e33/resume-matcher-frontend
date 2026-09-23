import { apiClient } from "../api-client";
import { ApiResponse, Application, ApplicationStatus } from "@/types";

export async function applyToJob(payload: {
  jobDescriptionId: string;
  resumeId: string;
  matchResultId?: string;
}): Promise<Application> {
  const res = await apiClient.post<ApiResponse<Application>>(
    "/applications",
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
