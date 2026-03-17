import { appStore } from "../appStore";
import { mockApiCall } from "./config";
import type { ApiResult } from "./types";
import type { WorkItem } from "../../data/mock-work-items";

export async function getWorkItems(deptId: string): Promise<ApiResult<WorkItem[]>> {
  return mockApiCall(() => appStore.getWorkItems(deptId));
}

export async function createWorkItem(
  deptId: string,
  data: Omit<WorkItem, "id">
): Promise<ApiResult<WorkItem>> {
  return mockApiCall(() => appStore.createWorkItem(deptId, data));
}

export async function updateWorkItem(
  deptId: string,
  itemId: string,
  updates: Partial<WorkItem>
): Promise<ApiResult<WorkItem>> {
  return mockApiCall(() => {
    const result = appStore.updateWorkItem(deptId, itemId, updates);
    if (!result) throw new Error(`Work item ${itemId} not found`);
    return result;
  });
}

export async function deleteWorkItem(
  deptId: string,
  itemId: string
): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteWorkItem(deptId, itemId);
    if (!result) throw new Error(`Work item ${itemId} not found`);
    return result;
  });
}
