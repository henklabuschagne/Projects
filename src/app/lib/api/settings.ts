import { appStore, type PlatformSettings } from "../appStore";
import { mockApiCall } from "./config";
import type { ApiResult } from "./types";

export async function getSettings(): Promise<ApiResult<PlatformSettings>> {
  return mockApiCall(() => appStore.settings);
}

export async function updateSettings(
  updates: Partial<PlatformSettings>
): Promise<ApiResult<PlatformSettings>> {
  return mockApiCall(() => appStore.updateSettings(updates));
}

export async function resetToDefaults(): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    appStore.resetToDefaults();
    return true;
  });
}
