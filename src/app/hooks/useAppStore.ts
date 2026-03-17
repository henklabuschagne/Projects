import { useState, useEffect, useMemo } from "react";
import { appStore, type Slice } from "../lib/appStore";
import { api } from "../lib/api";

export function useAppStore(...subscribeTo: Slice[]) {
  const [, bump] = useState(0);

  useEffect(() => {
    const unsubscribes = subscribeTo.map((slice) =>
      appStore.subscribe(slice, () => bump((v) => v + 1))
    );
    return () => unsubscribes.forEach((unsub) => unsub());
    // subscribeTo is static per component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Reactive State ────────────────────────────────────
  const departments = appStore.departments;
  const activeDepartments = appStore.activeDepartments;
  const workItems = appStore.workItems;
  const users = appStore.users;
  const notifications = appStore.notifications;
  const settings = appStore.settings;
  const workspaceConfigs = appStore.workspaceConfigs;
  const unreadCount = appStore.unreadNotificationCount;
  const totalUsers = appStore.totalUsers;
  const totalProjects = appStore.totalProjects;
  const uniqueStructureTypes = appStore.uniqueStructureTypes;

  // ─── Sync Read Helpers ─────────────────────────────────
  const reads = useMemo(
    () => ({
      getDepartmentById: (id: string) => appStore.getDepartmentById(id),
      getWorkItems: (deptId: string) => appStore.getWorkItems(deptId),
      getWorkspaceConfig: (deptId: string) => appStore.getWorkspaceConfig(deptId),
      getCalendarEvents: (deptId: string) => appStore.getCalendarEvents(deptId),
      getUsersByDepartment: (deptId: string) => appStore.getUsersByDepartment(deptId),
    }),
    []
  );

  // ─── Async Actions (routed through API layer) ─────────
  const actions = useMemo(
    () => ({
      // Departments
      createDepartment: (data: Parameters<typeof api.departments.createDepartment>[0]) =>
        api.departments.createDepartment(data),
      updateDepartment: (id: string, data: Parameters<typeof api.departments.updateDepartment>[1]) =>
        api.departments.updateDepartment(id, data),
      deleteDepartment: (id: string) => api.departments.deleteDepartment(id),
      cloneDepartment: (id: string) => api.departments.cloneDepartment(id),
      toggleDepartmentActive: (id: string) => api.departments.toggleDepartmentActive(id),

      // Work items
      createWorkItem: (deptId: string, data: Parameters<typeof api.workItems.createWorkItem>[1]) =>
        api.workItems.createWorkItem(deptId, data),
      updateWorkItem: (deptId: string, itemId: string, updates: Parameters<typeof api.workItems.updateWorkItem>[2]) =>
        api.workItems.updateWorkItem(deptId, itemId, updates),
      deleteWorkItem: (deptId: string, itemId: string) =>
        api.workItems.deleteWorkItem(deptId, itemId),

      // Users
      createUser: (data: Parameters<typeof api.users.createUser>[0]) =>
        api.users.createUser(data),
      updateUser: (id: string, data: Parameters<typeof api.users.updateUser>[1]) =>
        api.users.updateUser(id, data),
      deleteUser: (id: string) => api.users.deleteUser(id),

      // Notifications
      markNotificationRead: (id: string) => api.notifications.markNotificationRead(id),
      markAllNotificationsRead: () => api.notifications.markAllNotificationsRead(),

      // Settings
      updateSettings: (updates: Parameters<typeof api.settings.updateSettings>[0]) =>
        api.settings.updateSettings(updates),

      // Reset
      resetToDefaults: () => api.settings.resetToDefaults(),
    }),
    []
  );

  return {
    // Reactive state
    departments,
    activeDepartments,
    workItems,
    users,
    notifications,
    settings,
    workspaceConfigs,
    unreadCount,
    totalUsers,
    totalProjects,
    uniqueStructureTypes,
    // Sync reads
    reads,
    // Async writes
    actions,
  };
}
