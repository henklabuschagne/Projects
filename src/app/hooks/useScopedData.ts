import { useMemo } from "react";
import { useAuth } from "../lib/auth-context";
import { useAppStore } from "./useAppStore";
import type { Department } from "../data/types";
import type { WorkItem } from "../data/mock-work-items";

/**
 * Returns departments, work items, and notifications scoped
 * to the currently logged-in user's department access.
 * Admins see everything.
 */
export function useScopedData() {
  const { isAdmin, userDepartmentIds } = useAuth();
  const store = useAppStore("departments", "workItems", "notifications", "workspaceConfigs");

  const scopedDepartments = useMemo(() => {
    if (isAdmin) return store.departments;
    return store.departments.filter((d) => userDepartmentIds.includes(d.id));
  }, [isAdmin, userDepartmentIds, store.departments]);

  const scopedActiveDepartments = useMemo(() => {
    return scopedDepartments.filter((d) => d.active);
  }, [scopedDepartments]);

  const scopedWorkItems = useMemo(() => {
    if (isAdmin) return store.workItems;
    const scoped: Record<string, WorkItem[]> = {};
    for (const deptId of userDepartmentIds) {
      if (store.workItems[deptId]) {
        scoped[deptId] = store.workItems[deptId];
      }
    }
    return scoped;
  }, [isAdmin, userDepartmentIds, store.workItems]);

  const scopedNotifications = useMemo(() => {
    if (isAdmin) return store.notifications;
    return store.notifications.filter(
      (n) => !n.departmentId || userDepartmentIds.includes(n.departmentId)
    );
  }, [isAdmin, userDepartmentIds, store.notifications]);

  return {
    ...store,
    departments: scopedDepartments,
    activeDepartments: scopedActiveDepartments,
    workItems: scopedWorkItems,
    notifications: scopedNotifications,
  };
}
