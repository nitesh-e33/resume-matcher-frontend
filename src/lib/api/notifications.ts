import { apiClient } from "../api-client";
import { ApiResponse, AppNotification } from "@/types";

export async function getNotifications(): Promise<AppNotification[]> {
  const res =
    await apiClient.get<ApiResponse<AppNotification[]>>("/notifications");
  return res.data.data;
}

export async function markNotificationRead(
  id: string,
): Promise<AppNotification> {
  const res = await apiClient.patch<ApiResponse<AppNotification>>(
    `/notifications/${id}/read`,
  );
  return res.data.data;
}

export async function markAllNotificationsRead(): Promise<{ updated: number }> {
  const res = await apiClient.patch<ApiResponse<{ updated: number }>>(
    "/notifications/read-all",
  );
  return res.data.data;
}
