import { appStore, type AppUser } from "../appStore";
import { mockApiCall, errorResponse } from "./config";
import type { ApiResult } from "./types";

export async function getUsers(): Promise<ApiResult<AppUser[]>> {
  return mockApiCall(() => appStore.users);
}

export async function createUser(data: Omit<AppUser, "id">): Promise<ApiResult<AppUser>> {
  if (!data.name.trim()) {
    return errorResponse("VALIDATION_ERROR", "User name is required");
  }
  if (!data.email.trim()) {
    return errorResponse("VALIDATION_ERROR", "Email is required");
  }
  return mockApiCall(() => appStore.createUser(data));
}

export async function updateUser(
  id: string,
  data: Partial<AppUser>
): Promise<ApiResult<AppUser>> {
  return mockApiCall(() => {
    const result = appStore.updateUser(id, data);
    if (!result) throw new Error(`User ${id} not found`);
    return result;
  });
}

export async function deleteUser(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteUser(id);
    if (!result) throw new Error(`User ${id} not found`);
    return result;
  });
}

export async function getUsersByDepartment(deptId: string): Promise<ApiResult<AppUser[]>> {
  return mockApiCall(() => appStore.getUsersByDepartment(deptId));
}
