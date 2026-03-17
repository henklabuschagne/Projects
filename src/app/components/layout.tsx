import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import {
  LayoutDashboard,
  Building2,
  Settings,
  Users,
  FolderKanban,
  Bell,
  Search,
  Menu,
  LogOut,
  X,
  Loader2,
  Shield,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Toaster } from "sonner";
import { useAppStore } from "../hooks/useAppStore";
import { useAuth } from "../lib/auth-context";
import { DevApiPanel } from "./dev-api-panel";

interface NavItem {
  icon: typeof LayoutDashboard;
  label: string;
  path: string;
  adminOnly?: boolean;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: "Overview",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", path: "/" },
    ],
  },
  {
    label: "Management",
    items: [
      { icon: Building2, label: "Departments", path: "/departments" },
      { icon: FolderKanban, label: "Workspaces", path: "/workspaces" },
      { icon: Users, label: "Users", path: "/users", adminOnly: true },
    ],
  },
  {
    label: "System",
    items: [
      { icon: Settings, label: "Settings", path: "/settings", adminOnly: true },
    ],
  },
];

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount, notifications, actions, departments } = useAppStore("notifications", "departments");
  const { currentUser, isAdmin, userDepartmentIds, logout } = useAuth();
  const [markingRead, setMarkingRead] = useState(false);

  // For single-department users, resolve sidebar links directly to the department
  const userDepts = isAdmin
    ? departments
    : departments.filter((d) => userDepartmentIds.includes(d.id));
  const singleDeptId = !isAdmin && userDepts.length === 1 ? userDepts[0].id : null;

  /** Resolve a nav path — single-dept users skip listing pages */
  const resolveNavPath = (path: string) => {
    if (!singleDeptId) return path;
    if (path === "/departments") return `/departments/${singleDeptId}`;
    if (path === "/workspaces") return `/workspaces/${singleDeptId}`;
    return path;
  };

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    // For single-dept users, the resolved path includes the dept id
    const resolved = resolveNavPath(path);
    return location.pathname.startsWith(resolved) || location.pathname.startsWith(path);
  };

  const handleMarkAllRead = async () => {
    setMarkingRead(true);
    await actions.markAllNotificationsRead();
    setMarkingRead(false);
  };

  // Filter notifications by user's departments
  const visibleNotifications = isAdmin
    ? notifications
    : notifications.filter(
        (n) => !n.departmentId || userDepartmentIds.includes(n.departmentId)
      );
  const visibleUnread = visibleNotifications.filter((n) => !n.isRead).length;

  // Count departments visible to user
  const visibleDeptCount = isAdmin
    ? departments.length
    : departments.filter((d) => userDepartmentIds.includes(d.id)).length;

  // Filter nav sections: hide adminOnly items for non-admins, remove empty sections
  const filteredNavSections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.adminOnly || isAdmin),
  })).filter((section) => section.items.length > 0);

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full bg-background">
        {/* Mobile overlay */}
        {mobileOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-40 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed md:static z-50 h-full w-64 bg-card border-r border-border flex flex-col transition-transform duration-200
            ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          `}
        >
          {/* Brand Header */}
          <div className="p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-brand-primary flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-brand-main truncate" style={{ fontSize: "1.1rem", fontWeight: 600 }}>WorkPlatform</p>
                <p className="text-sm text-muted-foreground truncate">
                  {isAdmin ? "Admin Console" : "Workspace"}
                </p>
              </div>
            </div>
            {/* Close button on mobile */}
            <button
              className="absolute top-4 right-4 md:hidden text-muted-foreground hover:text-foreground cursor-pointer"
              onClick={() => setMobileOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 overflow-y-auto space-y-1">
            {filteredNavSections.map((section, si) => (
              <div key={section.label}>
                {si > 0 && <div className="my-4 border-t border-border" />}
                <p className="text-xs text-muted-foreground px-4 py-2 uppercase tracking-wider">
                  {section.label}
                </p>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const active = isActive(item.path);
                    return (
                      <button
                        key={item.path}
                        onClick={() => {
                          navigate(resolveNavPath(item.path));
                          setMobileOpen(false);
                        }}
                        className={`
                          w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors cursor-pointer
                          ${
                            active
                              ? "bg-brand-primary-light text-brand-primary font-medium"
                              : "text-foreground/80 hover:bg-muted hover:text-foreground"
                          }
                        `}
                      >
                        <item.icon
                          className={`w-5 h-5 ${
                            active ? "text-brand-primary" : "text-muted-foreground"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                        {item.label === "Departments" && !singleDeptId && (
                          <Badge variant="secondary" className="ml-auto text-[10px] px-1.5 py-0">
                            {visibleDeptCount}
                          </Badge>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Current User + Logout */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center gap-3 px-4 py-3 mb-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-brand-primary-light text-brand-primary text-sm">
                  {currentUser?.avatar || "??"}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm truncate">{currentUser?.name || "Unknown"}</p>
                  {isAdmin && <Shield className="w-3 h-3 text-brand-primary shrink-0" />}
                </div>
                <p className="text-xs text-muted-foreground truncate">{currentUser?.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="h-14 border-b border-border flex items-center px-4 md:px-8 gap-3 shrink-0 bg-card">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>

            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search departments, projects..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {/* Role badge */}
              {!isAdmin && currentUser && (
                <Badge variant="outline" className="text-xs hidden sm:inline-flex">
                  {currentUser.role}
                </Badge>
              )}

              {/* Notifications dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-5 h-5" />
                    {visibleUnread > 0 && (
                      <Badge
                        variant="destructive"
                        className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px]"
                      >
                        {visibleUnread}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <div className="flex items-center justify-between px-3 py-2">
                    <p className="text-sm font-medium">Notifications</p>
                    {visibleUnread > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs text-brand-primary hover:underline cursor-pointer"
                        disabled={markingRead}
                      >
                        {markingRead ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          "Mark all read"
                        )}
                      </button>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  <div className="max-h-72 overflow-y-auto">
                    {visibleNotifications.slice(0, 8).map((n) => (
                      <DropdownMenuItem
                        key={n.id}
                        className={`flex items-start gap-3 p-3 ${!n.isRead ? "bg-brand-primary-light/30" : ""}`}
                        onClick={() => actions.markNotificationRead(n.id)}
                      >
                        <div
                          className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: n.departmentColor || "#6B7280" }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm">{n.title}</p>
                          <p className="text-xs text-muted-foreground truncate">{n.message}</p>
                        </div>
                      </DropdownMenuItem>
                    ))}
                    {visibleNotifications.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        No notifications
                      </div>
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto">
            <Outlet />
          </main>
        </div>

        {/* DevApiPanel */}
        <DevApiPanel />

        {/* Toast */}
        <Toaster position="bottom-right" />
      </div>
    </TooltipProvider>
  );
}