import { apiClient } from "../api-client";
import { ApiResponse, ExternalJobsSearchResponse } from "@/types";

export async function searchExternalJobs(params: {
  query?: string;
  location?: string;
  remoteOnly?: boolean;
  page?: number;
}): Promise<ExternalJobsSearchResponse> {
  const searchParams = new URLSearchParams();
  if (params.query) searchParams.set("query", params.query);
  if (params.location) searchParams.set("location", params.location);
  if (params.remoteOnly) searchParams.set("remoteOnly", "true");
  if (params.page) searchParams.set("page", String(params.page));

  const res = await apiClient.get<ApiResponse<ExternalJobsSearchResponse>>(
    `/external-jobs?${searchParams.toString()}`,
  );
  return res.data.data;
}
