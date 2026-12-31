import { apiClient } from "../api-client";
import type { ApiResponse, RecruiterMember } from "@/types";

export async function getRecruiters(): Promise<RecruiterMember[]> {
  const res =
    await apiClient.get<ApiResponse<RecruiterMember[]>>("/users/recruiters");
  return res.data.data;
}

export async function createRecruiter(payload: {
  fullName: string;
  email: string;
  password: string;
  companyName?: string;
}): Promise<RecruiterMember> {
  const res = await apiClient.post<ApiResponse<RecruiterMember>>(
    "/users/recruiters",
    payload,
  );
  return res.data.data;
}
