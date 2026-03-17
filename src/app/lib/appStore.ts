// ─── Centralized Data Store ────────────────────────────
// Single source of truth for all application state.
// Components NEVER import this directly (except for type imports).
// Only the API layer and useAppStore hook import this.

import type { Department, StructureType, DepartmentWorkspaceConfig } from "../data/types";
import {
  DEFAULT_DEPARTMENTS,
  WORKSPACE_CONFIGS as DEFAULT_WORKSPACE_CONFIGS,
  DEPARTMENT_COLORS,
  STRUCTURE_TYPES,
} from "../data/types";
import {
  DEPARTMENT_WORK_ITEMS as DEFAULT_WORK_ITEMS,
  type WorkItem,
  type CalendarEvent,
  generateCalendarEvents,
} from "../data/mock-work-items";

// ─── Additional Types ──────────────────────────────────

export interface AppNotification {
  id: string;
  type: "info" | "success" | "warning" | "error" | "activity";
  title: string;
  message: string;
  isRead: boolean;
  timestamp: Date;
  departmentId?: string;
  departmentName?: string;
  departmentColor?: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: string;
  departments: string[];
  avatar: string;
  active: boolean;
}

export interface PlatformSettings {
  organizationName: string;
  defaultTimezone: string;
  allowCustomDepartments: boolean;
  allowCustomStructures: boolean;
  crossDepartmentAssignments: boolean;
  dataDrivenDepartments: boolean;
  dynamicExtensibility: boolean;
}

// ─── Subscriber System ─────────────────────────────────

export type Slice =
  | "departments"
  | "workItems"
  | "users"
  | "notifications"
  | "settings"
  | "workspaceConfigs";

type Listener = () => void;

const subscribers: Record<Slice, Set<Listener>> = {
  departments: new Set(),
  workItems: new Set(),
  users: new Set(),
  notifications: new Set(),
  settings: new Set(),
  workspaceConfigs: new Set(),
};

function notify(slice: Slice) {
  subscribers[slice].forEach((fn) => fn());
  persistSlice(slice);
}

// ─── localStorage Persistence ──────────────────────────

const STORAGE_PREFIX = "workplatform_";

function persistSlice(slice: Slice) {
  try {
    let data: unknown;
    switch (slice) {
      case "departments": data = departments; break;
      case "workItems": data = workItems; break;
      case "users": data = users; break;
      case "notifications": data = notifications; break;
      case "settings": data = settings; break;
      case "workspaceConfigs": data = workspaceConfigs; break;
    }
    localStorage.setItem(
      `${STORAGE_PREFIX}${slice}`,
      JSON.stringify(data, (_, v) => (v instanceof Date ? v.toISOString() : v))
    );
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

function loadSlice<T>(slice: Slice, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${slice}`);
    if (!raw) return fallback;
    return JSON.parse(raw, (key, value) => {
      if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) {
        return new Date(value);
      }
      return value;
    });
  } catch {
    return fallback;
  }
}

function clearAllStorage() {
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith(STORAGE_PREFIX)) {
      localStorage.removeItem(key);
    }
  });
}

// ─── Seed Data ─────────────────────────────────────────

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const DEFAULT_USERS: AppUser[] = [
  { id: "u0", name: "Admin User", email: "admin@company.com", role: "Admin", departments: [], avatar: "AD", active: true },
  { id: "u1", name: "Sarah Mitchell", email: "sarah@company.com", role: "Department Head", departments: ["dept-1"], avatar: "SM", active: true },
  { id: "u2", name: "James Parker", email: "james@company.com", role: "Department Head", departments: ["dept-2"], avatar: "JP", active: true },
  { id: "u3", name: "Alex Rivera", email: "alex@company.com", role: "Manager", departments: ["dept-3"], avatar: "AR", active: true },
  { id: "u4", name: "Maria Chen", email: "maria@company.com", role: "Department Head", departments: ["dept-4"], avatar: "MC", active: true },
  { id: "u5", name: "David Kim", email: "david@company.com", role: "Department Head", departments: ["dept-5"], avatar: "DK", active: true },
  { id: "u6", name: "Lisa Zhang", email: "lisa@company.com", role: "Product Lead", departments: ["dept-6"], avatar: "LZ", active: true },
  { id: "u7", name: "Tom Bradley", email: "tom@company.com", role: "Department Head", departments: ["dept-7"], avatar: "TB", active: true },
  { id: "u8", name: "Ryan Foster", email: "ryan@company.com", role: "Team Lead", departments: ["dept-8"], avatar: "RF", active: true },
  { id: "u9", name: "Jennifer Adams", email: "jennifer@company.com", role: "Director", departments: ["dept-9"], avatar: "JA", active: true },
  { id: "u10", name: "Patricia Moore", email: "patricia@company.com", role: "HR Director", departments: ["dept-10"], avatar: "PM", active: true },
  { id: "u11", name: "Michael Torres", email: "michael@company.com", role: "PMO Director", departments: ["dept-11"], avatar: "MT", active: true },
  { id: "u12", name: "Karen White", email: "karen@company.com", role: "Admin Lead", departments: ["dept-12"], avatar: "KW", active: true },
  { id: "u13", name: "Amy Kim", email: "amy@company.com", role: "Designer", departments: ["dept-2", "dept-6"], avatar: "AK", active: true },
  { id: "u14", name: "Chris Lee", email: "chris@company.com", role: "Analyst", departments: ["dept-1", "dept-3"], avatar: "CL", active: true },
  { id: "u15", name: "Diana Fisher", email: "diana@company.com", role: "Project Manager", departments: ["dept-5", "dept-4"], avatar: "DF", active: true },
  { id: "u16", name: "Mike Rodriguez", email: "mike@company.com", role: "Sales Rep", departments: ["dept-1"], avatar: "MR", active: true },
  { id: "u17", name: "Nina Wang", email: "nina@company.com", role: "BD Manager", departments: ["dept-3"], avatar: "NW", active: true },
  { id: "u18", name: "Kate Wilson", email: "kate@company.com", role: "CS Manager", departments: ["dept-4"], avatar: "KWI", active: true },
  { id: "u19", name: "Paul Singh", email: "paul@company.com", role: "Implementation Lead", departments: ["dept-5"], avatar: "PS", active: true },
  { id: "u20", name: "Elena Vasquez", email: "elena@company.com", role: "DevOps Engineer", departments: ["dept-8"], avatar: "EV", active: true },
];

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  { id: "n1", type: "activity", title: "Pipeline Updated", message: "Sales pipeline stage updated for Acme Corp deal", isRead: false, timestamp: new Date(Date.now() - 5 * 60000), departmentId: "dept-1", departmentName: "Sales", departmentColor: "#3B82F6" },
  { id: "n2", type: "success", title: "Campaign Approved", message: "Q1 Launch Campaign has been approved and is now live", isRead: false, timestamp: new Date(Date.now() - 12 * 60000), departmentId: "dept-2", departmentName: "Marketing", departmentColor: "#EC4899" },
  { id: "n3", type: "info", title: "Milestone Completed", message: "Implementation project milestone 'Phase 2' completed", isRead: false, timestamp: new Date(Date.now() - 25 * 60000), departmentId: "dept-5", departmentName: "Implementation", departmentColor: "#F59E0B" },
  { id: "n4", type: "warning", title: "SLA Alert", message: "Support SLA threshold at 94% — approaching critical level", isRead: true, timestamp: new Date(Date.now() - 60 * 60000), departmentId: "dept-7", departmentName: "Support", departmentColor: "#EF4444" },
  { id: "n5", type: "success", title: "Feature Released", message: "Analytics Dashboard v2 successfully deployed to production", isRead: true, timestamp: new Date(Date.now() - 2 * 3600000), departmentId: "dept-6", departmentName: "Product", departmentColor: "#6366F1" },
  { id: "n6", type: "info", title: "Deployment Success", message: "DevOps pipeline v4.1.3 deployed successfully", isRead: true, timestamp: new Date(Date.now() - 3 * 3600000), departmentId: "dept-8", departmentName: "DevOps", departmentColor: "#06B6D4" },
  { id: "n7", type: "warning", title: "Budget Alert", message: "Implementation project budget utilization at 94%", isRead: false, timestamp: new Date(Date.now() - 45 * 60000), departmentId: "dept-5", departmentName: "Implementation", departmentColor: "#F59E0B" },
  { id: "n8", type: "error", title: "Escalation Filed", message: "GlobalRetail escalation requires immediate attention", isRead: false, timestamp: new Date(Date.now() - 15 * 60000), departmentId: "dept-4", departmentName: "Client Services", departmentColor: "#10B981" },
];

const DEFAULT_SETTINGS: PlatformSettings = {
  organizationName: "Acme Corporation",
  defaultTimezone: "UTC-5 (Eastern)",
  allowCustomDepartments: true,
  allowCustomStructures: true,
  crossDepartmentAssignments: true,
  dataDrivenDepartments: true,
  dynamicExtensibility: true,
};

// ─── State ─────────────────────────────────────────────

let departments: Department[] = loadSlice("departments", DEFAULT_DEPARTMENTS);
let workItems: Record<string, WorkItem[]> = loadSlice("workItems", DEFAULT_WORK_ITEMS);
let users: AppUser[] = loadSlice("users", DEFAULT_USERS);
let notifications: AppNotification[] = loadSlice("notifications", DEFAULT_NOTIFICATIONS);
let settings: PlatformSettings = loadSlice("settings", DEFAULT_SETTINGS);
let workspaceConfigs: Record<string, DepartmentWorkspaceConfig> = loadSlice("workspaceConfigs", DEFAULT_WORKSPACE_CONFIGS);

// ─── Department CRUD ───────────────────────────────────

function getDepartments(): Department[] {
  return departments;
}

function getDepartmentById(id: string): Department | null {
  return departments.find((d) => d.id === id) || null;
}

function createDepartment(data: Omit<Department, "id" | "createdAt" | "userCount" | "projectCount">): Department {
  const dept: Department = {
    ...data,
    id: `dept-${generateId()}`,
    userCount: 0,
    projectCount: 0,
    createdAt: new Date().toISOString().split("T")[0],
  };
  departments = [...departments, dept];
  // Initialize empty work items for new department
  workItems = { ...workItems, [dept.id]: [] };
  notify("departments");
  notify("workItems");

  // Create notification
  addNotification({
    type: "success",
    title: "Department Created",
    message: `New department "${dept.name}" has been created`,
    departmentId: dept.id,
    departmentName: dept.name,
    departmentColor: dept.color,
  });

  return dept;
}

function updateDepartment(id: string, updates: Partial<Department>): Department | null {
  const index = departments.findIndex((d) => d.id === id);
  if (index === -1) return null;
  departments[index] = { ...departments[index], ...updates };
  departments = [...departments];
  notify("departments");
  return departments[index];
}

function deleteDepartment(id: string): boolean {
  const dept = departments.find((d) => d.id === id);
  if (!dept) return false;
  departments = departments.filter((d) => d.id !== id);
  // Clean up related data
  const { [id]: _, ...remainingWorkItems } = workItems;
  workItems = remainingWorkItems;
  const { [id]: __, ...remainingConfigs } = workspaceConfigs;
  workspaceConfigs = remainingConfigs;
  notifications = notifications.filter((n) => n.departmentId !== id);
  notify("departments");
  notify("workItems");
  notify("notifications");
  notify("workspaceConfigs");
  return true;
}

function cloneDepartment(id: string): Department | null {
  const source = departments.find((d) => d.id === id);
  if (!source) return null;
  const clone: Department = {
    ...source,
    id: `dept-${generateId()}`,
    name: `${source.name} (Copy)`,
    code: `${source.code}-COPY`,
    userCount: 0,
    projectCount: 0,
    createdAt: new Date().toISOString().split("T")[0],
  };
  departments = [...departments, clone];
  notify("departments");
  return clone;
}

function toggleDepartmentActive(id: string): Department | null {
  const index = departments.findIndex((d) => d.id === id);
  if (index === -1) return null;
  departments[index] = { ...departments[index], active: !departments[index].active };
  departments = [...departments];
  notify("departments");
  return departments[index];
}

// ─── Work Items CRUD ───────────────────────────────────

function getWorkItems(deptId: string): WorkItem[] {
  return workItems[deptId] || [];
}

function createWorkItem(deptId: string, data: Omit<WorkItem, "id">): WorkItem {
  const item: WorkItem = { ...data, id: `wi-${generateId()}` };
  workItems = {
    ...workItems,
    [deptId]: [...(workItems[deptId] || []), item],
  };
  notify("workItems");
  return item;
}

function updateWorkItem(deptId: string, itemId: string, updates: Partial<WorkItem>): WorkItem | null {
  const items = workItems[deptId];
  if (!items) return null;
  const index = items.findIndex((i) => i.id === itemId);
  if (index === -1) return null;
  items[index] = { ...items[index], ...updates };
  workItems = { ...workItems, [deptId]: [...items] };
  notify("workItems");
  return items[index];
}

function deleteWorkItem(deptId: string, itemId: string): boolean {
  const items = workItems[deptId];
  if (!items) return false;
  const before = items.length;
  workItems = {
    ...workItems,
    [deptId]: items.filter((i) => i.id !== itemId),
  };
  if (workItems[deptId].length < before) {
    notify("workItems");
    return true;
  }
  return false;
}

// ─── Users CRUD ────────────────────────────────────────

function getUsers(): AppUser[] {
  return users;
}

function createUser(data: Omit<AppUser, "id">): AppUser {
  const user: AppUser = { ...data, id: `u-${generateId()}` };
  users = [...users, user];
  notify("users");
  return user;
}

function updateUser(id: string, updates: Partial<AppUser>): AppUser | null {
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return null;
  users[index] = { ...users[index], ...updates };
  users = [...users];
  notify("users");
  return users[index];
}

function deleteUser(id: string): boolean {
  const before = users.length;
  users = users.filter((u) => u.id !== id);
  if (users.length < before) {
    notify("users");
    return true;
  }
  return false;
}

// ─── Notifications ─────────────────────────────────────

function getNotifications(): AppNotification[] {
  return notifications;
}

function addNotification(data: Omit<AppNotification, "id" | "isRead" | "timestamp">): AppNotification {
  const n: AppNotification = {
    ...data,
    id: `notif-${generateId()}`,
    isRead: false,
    timestamp: new Date(),
  };
  notifications = [n, ...notifications];
  notify("notifications");
  return n;
}

function markNotificationRead(id: string): boolean {
  const index = notifications.findIndex((n) => n.id === id);
  if (index === -1) return false;
  notifications[index] = { ...notifications[index], isRead: true };
  notifications = [...notifications];
  notify("notifications");
  return true;
}

function markAllNotificationsRead(): void {
  notifications = notifications.map((n) => ({ ...n, isRead: true }));
  notify("notifications");
}

// ─── Settings ──────────────────────────────────────────

function getSettings(): PlatformSettings {
  return settings;
}

function updateSettings(updates: Partial<PlatformSettings>): PlatformSettings {
  settings = { ...settings, ...updates };
  notify("settings");
  return settings;
}

// ─── Workspace Configs ─────────────────────────────────

function getWorkspaceConfig(deptId: string): DepartmentWorkspaceConfig | null {
  return workspaceConfigs[deptId] || null;
}

function updateWorkspaceConfig(deptId: string, updates: Partial<DepartmentWorkspaceConfig>): DepartmentWorkspaceConfig {
  const existing = workspaceConfigs[deptId] || { departmentId: deptId, terminology: {}, widgets: [], kpis: [], defaultView: "Board", actionButtons: [] };
  workspaceConfigs = {
    ...workspaceConfigs,
    [deptId]: { ...existing, ...updates },
  };
  notify("workspaceConfigs");
  return workspaceConfigs[deptId];
}

// ─── Computed Getters ──────────────────────────────────

function getActiveDepartments(): Department[] {
  return departments.filter((d) => d.active);
}

function getTotalUsers(): number {
  return departments.reduce((s, d) => s + d.userCount, 0);
}

function getTotalProjects(): number {
  return departments.reduce((s, d) => s + d.projectCount, 0);
}

function getUniqueStructureTypes(): number {
  return new Set(departments.filter((d) => d.active).map((d) => d.structureType)).size;
}

function getCalendarEvents(deptId: string): CalendarEvent[] {
  const dept = departments.find((d) => d.id === deptId);
  if (!dept) return [];
  return generateCalendarEvents(deptId, dept.color);
}

function getUsersByDepartment(deptId: string): AppUser[] {
  return users.filter((u) => u.departments.includes(deptId));
}

// ─── Reset ─────────────────────────────────────────────

function resetToDefaults(): void {
  clearAllStorage();
  departments = [...DEFAULT_DEPARTMENTS];
  workItems = { ...DEFAULT_WORK_ITEMS };
  users = [...DEFAULT_USERS];
  notifications = [...DEFAULT_NOTIFICATIONS];
  settings = { ...DEFAULT_SETTINGS };
  workspaceConfigs = { ...DEFAULT_WORKSPACE_CONFIGS };
  // Notify all slices
  (Object.keys(subscribers) as Slice[]).forEach((slice) => {
    subscribers[slice].forEach((fn) => fn());
  });
}

// ─── Public API ────────────────────────────────────────

export const appStore = {
  // Reactive state
  get departments() { return departments; },
  get workItems() { return workItems; },
  get users() { return users; },
  get notifications() { return notifications; },
  get settings() { return settings; },
  get workspaceConfigs() { return workspaceConfigs; },

  // Computed
  get activeDepartments() { return getActiveDepartments(); },
  get totalUsers() { return getTotalUsers(); },
  get totalProjects() { return getTotalProjects(); },
  get uniqueStructureTypes() { return getUniqueStructureTypes(); },
  get unreadNotificationCount() { return notifications.filter((n) => !n.isRead).length; },

  // Department methods
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  cloneDepartment,
  toggleDepartmentActive,

  // Work item methods
  getWorkItems,
  createWorkItem,
  updateWorkItem,
  deleteWorkItem,

  // User methods
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getUsersByDepartment,

  // Notification methods
  getNotifications,
  addNotification,
  markNotificationRead,
  markAllNotificationsRead,

  // Settings methods
  getSettings,
  updateSettings,

  // Workspace config methods
  getWorkspaceConfig,
  updateWorkspaceConfig,

  // Calendar
  getCalendarEvents,

  // Reset
  resetToDefaults,

  // Pub/sub
  subscribe(slice: Slice, listener: Listener): () => void {
    subscribers[slice].add(listener);
    return () => subscribers[slice].delete(listener);
  },
};