import { createBrowserRouter } from "react-router";
import { Layout } from "./components/layout";
import { DashboardPage } from "./components/dashboard-page";
import { DepartmentsPage } from "./components/departments-page";
import { DepartmentConfigPage } from "./components/department-config-page";
import { WorkspacesListPage } from "./components/workspaces-list-page";
import { WorkspacePage } from "./components/workspace-page";
import { UsersPage } from "./components/users-page";
import { SettingsPage } from "./components/settings-page";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: DashboardPage },
      { path: "departments", Component: DepartmentsPage },
      { path: "departments/:id", Component: DepartmentConfigPage },
      { path: "workspaces", Component: WorkspacesListPage },
      { path: "workspaces/:id", Component: WorkspacePage },
      { path: "users", Component: UsersPage },
      { path: "settings", Component: SettingsPage },
    ],
  },
]);
