import { appStore } from "../appStore";
import { mockApiCall, errorResponse } from "./config";
import type { ApiResult } from "./types";
import type { Department, StructureType } from "../../data/types";

export async function getDepartments(): Promise<ApiResult<Department[]>> {
  return mockApiCall(() => appStore.departments);
}

export async function getDepartmentById(id: string): Promise<ApiResult<Department>> {
  return mockApiCall(() => {
    const dept = appStore.getDepartmentById(id);
    if (!dept) throw new Error(`Department ${id} not found`);
    return dept;
  });
}

export async function createDepartment(data: {
  name: string;
  code: string;
  description: string;
  active: boolean;
  owner: string;
  structureType: StructureType;
  color: string;
  billingEnabled: boolean;
  timesheetRequired: boolean;
  parentDepartment?: string | null;
  defaultWorkModel?: string;
  defaultViews?: string[];
  defaultStatuses?: string[];
  defaultTaskTypes?: string[];
  approvalRules?: string;
  defaultTemplateSet?: string;
  reportingGroup?: string;
  accessRules?: string;
  notificationRules?: string;
}): Promise<ApiResult<Department>> {
  if (!data.name.trim()) {
    return errorResponse("VALIDATION_ERROR", "Department name is required");
  }
  if (!data.code.trim()) {
    return errorResponse("VALIDATION_ERROR", "Department code is required");
  }

  return mockApiCall(() =>
    appStore.createDepartment({
      name: data.name,
      code: data.code,
      description: data.description,
      active: data.active,
      owner: data.owner,
      parentDepartment: data.parentDepartment || null,
      structureType: data.structureType,
      defaultWorkModel: data.defaultWorkModel || "Default",
      defaultViews: data.defaultViews || ["Board", "List"],
      defaultStatuses: data.defaultStatuses || ["To Do", "In Progress", "Done"],
      defaultTaskTypes: data.defaultTaskTypes || ["Task"],
      color: data.color,
      billingEnabled: data.billingEnabled,
      timesheetRequired: data.timesheetRequired,
      approvalRules: data.approvalRules || "",
      defaultTemplateSet: data.defaultTemplateSet || "",
      reportingGroup: data.reportingGroup || "",
      accessRules: data.accessRules || "",
      notificationRules: data.notificationRules || "",
    })
  );
}

export async function updateDepartment(
  id: string,
  data: Partial<Department>
): Promise<ApiResult<Department>> {
  return mockApiCall(() => {
    const result = appStore.updateDepartment(id, data);
    if (!result) throw new Error(`Department ${id} not found`);
    return result;
  });
}

export async function deleteDepartment(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteDepartment(id);
    if (!result) throw new Error(`Department ${id} not found`);
    return result;
  });
}

export async function cloneDepartment(id: string): Promise<ApiResult<Department>> {
  return mockApiCall(() => {
    const result = appStore.cloneDepartment(id);
    if (!result) throw new Error(`Department ${id} not found`);
    return result;
  });
}

export async function toggleDepartmentActive(id: string): Promise<ApiResult<Department>> {
  return mockApiCall(() => {
    const result = appStore.toggleDepartmentActive(id);
    if (!result) throw new Error(`Department ${id} not found`);
    return result;
  });
}
