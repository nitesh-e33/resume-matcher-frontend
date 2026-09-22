import { apiClient } from "../api-client";
import {
  ApiResponse,
  AuthResponse,
  RegisterPayload,
  LoginPayload,
} from "@/types";

export async function register(
  payload: RegisterPayload,
): Promise<AuthResponse> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>(
    "/auth/register",
    payload,
  );
  return res.data.data;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>(
    "/auth/login",
    payload,
  );
  return res.data.data;
}
