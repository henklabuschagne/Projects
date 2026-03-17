import { appStore, type AppNotification } from "../appStore";
import { mockApiCall } from "./config";
import type { ApiResult } from "./types";

export async function getNotifications(): Promise<ApiResult<AppNotification[]>> {
  return mockApiCall(() => appStore.notifications);
}

export async function addNotification(
  data: Omit<AppNotification, "id" | "isRead" | "timestamp">
): Promise<ApiResult<AppNotification>> {
  return mockApiCall(() => appStore.addNotification(data));
}

export async function markNotificationRead(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.markNotificationRead(id);
    if (!result) throw new Error(`Notification ${id} not found`);
    return result;
  });
}

export async function markAllNotificationsRead(): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    appStore.markAllNotificationsRead();
    return true;
  });
}
