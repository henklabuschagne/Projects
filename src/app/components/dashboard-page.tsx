import { useMemo } from "react";
import { useNavigate } from "react-router";
import {
  Building2,
  Users,
  FolderKanban,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowRight,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  BarChart3,
  Target,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useScopedData } from "../hooks/useScopedData";
import { useAuth } from "../lib/auth-context";
import { STRUCTURE_TYPES } from "../data/types";
import type { WorkItem } from "../data/mock-work-items";

// ── Priority colours ────────────────────────────────────
const PRIORITY_DOT: Record<string, string> = {
  Critical: "#EF4444",
  High: "#F97316",
  Medium: "#EAB308",
  Low: "#22C55E",
};

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    departments,
    activeDepartments,
    workItems,
    workspaceConfigs,
    totalUsers,
    totalProjects,
    uniqueStructureTypes,
    notifications,
  } = useScopedData();
  const { isAdmin, currentUser } = useAuth();

  // ── All work items across every department ────────────
  const allItems = useMemo(() => {
    const items: (WorkItem & { deptId: string; deptName: string; deptColor: string })[] = [];
    for (const dept of departments) {
      const deptItems = workItems[dept.id] || [];
      for (const item of deptItems) {
        items.push({ ...item, deptId: dept.id, deptName: dept.name, deptColor: dept.color });
      }
    }
    return items;
  }, [departments, workItems]);

  const totalItemCount = allItems.length;
  const completedItems = allItems.filter((i) => i.progress === 100);
  const blockedItems = allItems.filter((i) =>
    ["Blocked", "Waiting", "On Hold", "Critical"].includes(i.status)
  );
  const inProgressItems = allItems.filter(
    (i) => i.progress > 0 && i.progress < 100
  );
  const overdueItems = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return allItems.filter(
      (i) => new Date(i.endDate) < today && i.progress < 100
    );
  }, [allItems]);
  const criticalItems = allItems.filter((i) => i.priority === "Critical" && i.progress < 100);
  const milestoneItems = allItems.filter((i) => i.milestone);

  // Average progress
  const avgProgress =
    totalItemCount > 0
      ? Math.round(
          allItems.reduce((s, i) => s + i.progress, 0) / totalItemCount
        )
      : 0;

  // Total estimated hours
  const totalEstHours = allItems.reduce(
    (s, i) => s + (i.estimatedHours || 0),
    0
  );

  // ── Per-department stats ──────────────────────────────
  const deptStats = useMemo(() => {
    return activeDepartments.map((dept) => {
      const items = workItems[dept.id] || [];
      const total = items.length;
      const completed = items.filter((i) => i.progress === 100).length;
      const blocked = items.filter((i) =>
        ["Blocked", "Waiting", "On Hold"].includes(i.status)
      ).length;
      const avg = total > 0
        ? Math.round(items.reduce((s, i) => s + i.progress, 0) / total)
        : 0;
      const estHours = items.reduce((s, i) => s + (i.estimatedHours || 0), 0);
      const config = workspaceConfigs[dept.id];
      const st = STRUCTURE_TYPES.find((s) => s.id === dept.structureType);
      return { dept, total, completed, blocked, avg, estHours, config, st };
    });
  }, [activeDepartments, workItems, workspaceConfigs]);

  // ── Priority breakdown ────────────────────────────────
  const priorityBreakdown = useMemo(() => {
    const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    allItems.forEach((i) => {
      if (i.progress < 100 && counts[i.priority] !== undefined) {
        counts[i.priority]++;
      }
    });
    return counts;
  }, [allItems]);

  // Recent activity
  const recentActivity = notifications.slice(0, 8);

  // ── Upcoming milestones (next 30 days) ────────────────
  const upcomingMilestones = useMemo(() => {
    const today = new Date();
    const futureLimit = new Date();
    futureLimit.setDate(futureLimit.getDate() + 30);
    return allItems
      .filter(
        (i) =>
          i.milestone &&
          i.progress < 100 &&
          new Date(i.endDate) >= today &&
          new Date(i.endDate) <= futureLimit
      )
      .sort(
        (a, b) =>
          new Date(a.endDate).getTime() - new Date(b.endDate).getTime()
      );
  }, [allItems]);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

  // Top-level stats cards
  const scopedUserCount = activeDepartments.reduce((s, d) => s + d.userCount, 0);
  const stats = [
    {
      icon: Building2,
      label: isAdmin ? "Active Departments" : "My Departments",
      value: activeDepartments.length.toString(),
      bgClass: "bg-blue-50",
      iconClass: "text-blue-600",
    },
    {
      icon: Users,
      label: isAdmin ? "Total Users" : "Team Members",
      value: isAdmin ? totalUsers.toString() : scopedUserCount.toString(),
      bgClass: "bg-emerald-50",
      iconClass: "text-emerald-600",
    },
    {
      icon: FolderKanban,
      label: "Active Items",
      value: totalItemCount.toString(),
      bgClass: "bg-amber-50",
      iconClass: "text-amber-600",
      sub: `${completedItems.length} complete`,
    },
    {
      icon: Target,
      label: "Avg Progress",
      value: `${avgProgress}%`,
      bgClass: "bg-violet-50",
      iconClass: "text-violet-600",
      sub: `${totalEstHours.toLocaleString()}h estimated`,
    },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl mb-1">
          {isAdmin ? "Platform Overview" : `${currentUser?.name}'s Dashboard`}
        </h1>
        <p className="text-muted-foreground text-sm">
          {isAdmin
            ? "Consolidated cross-department work management dashboard"
            : `Showing data for ${activeDepartments.map((d) => d.name).join(", ")}`}
        </p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 md:p-5">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 ${s.bgClass} rounded-lg`}>
                  <s.icon className={`w-5 h-5 ${s.iconClass}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground truncate">
                    {s.label}
                  </p>
                  <p className="text-xl">{s.value}</p>
                  {s.sub && (
                    <p className="text-[10px] text-muted-foreground">
                      {s.sub}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alert banners */}
      {(criticalItems.length > 0 || overdueItems.length > 0 || blockedItems.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {criticalItems.length > 0 && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 border border-red-200">
              <Zap className="w-4 h-4 text-red-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm text-red-700">
                  {criticalItems.length} Critical Item
                  {criticalItems.length !== 1 ? "s" : ""}
                </p>
                <p className="text-[10px] text-red-500 truncate">
                  {criticalItems
                    .slice(0, 2)
                    .map((i) => i.title)
                    .join(", ")}
                </p>
              </div>
            </div>
          )}
          {overdueItems.length > 0 && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-orange-50 border border-orange-200">
              <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm text-orange-700">
                  {overdueItems.length} Overdue
                </p>
                <p className="text-[10px] text-orange-500 truncate">
                  Across{" "}
                  {new Set(overdueItems.map((i) => i.deptName)).size}{" "}
                  department
                  {new Set(overdueItems.map((i) => i.deptName)).size !== 1
                    ? "s"
                    : ""}
                </p>
              </div>
            </div>
          )}
          {blockedItems.length > 0 && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-yellow-50 border border-yellow-200">
              <Clock className="w-4 h-4 text-yellow-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm text-yellow-700">
                  {blockedItems.length} Blocked / Waiting
                </p>
                <p className="text-[10px] text-yellow-600 truncate">
                  Needs attention across teams
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main content grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left column: Department health cards */}
        <div className="xl:col-span-2 space-y-6">
          {/* Department Health */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                Department Health Overview
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={() => navigate("/departments")}
              >
                Manage <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-t border-border">
                      <th className="text-left p-3 text-xs text-muted-foreground">
                        Department
                      </th>
                      <th className="text-center p-3 text-xs text-muted-foreground hidden sm:table-cell">
                        Items
                      </th>
                      <th className="text-center p-3 text-xs text-muted-foreground hidden md:table-cell">
                        Done
                      </th>
                      <th className="text-center p-3 text-xs text-muted-foreground hidden md:table-cell">
                        Blocked
                      </th>
                      <th className="text-left p-3 text-xs text-muted-foreground w-40">
                        Progress
                      </th>
                      <th className="text-center p-3 text-xs text-muted-foreground hidden lg:table-cell">
                        Hours
                      </th>
                      <th className="text-right p-3 text-xs text-muted-foreground w-16" />
                    </tr>
                  </thead>
                  <tbody>
                    {deptStats.map(
                      ({
                        dept,
                        total,
                        completed,
                        blocked,
                        avg,
                        estHours,
                        st,
                      }) => (
                        <tr
                          key={dept.id}
                          className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                          onClick={() => navigate(`/workspaces/${dept.id}`)}
                        >
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                                style={{
                                  backgroundColor: dept.color + "18",
                                  color: dept.color,
                                }}
                              >
                                <Building2 className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <span className="text-sm truncate block">
                                  {dept.name}
                                </span>
                                <span className="text-[10px] text-muted-foreground">
                                  {st?.label}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-center hidden sm:table-cell">
                            <span className="text-sm">{total}</span>
                          </td>
                          <td className="p-3 text-center hidden md:table-cell">
                            <span className="text-sm text-green-600">
                              {completed}
                            </span>
                          </td>
                          <td className="p-3 text-center hidden md:table-cell">
                            {blocked > 0 ? (
                              <span className="text-sm text-red-500">
                                {blocked}
                              </span>
                            ) : (
                              <span className="text-sm text-muted-foreground">
                                0
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <Progress
                                value={avg}
                                className="h-2 flex-1"
                              />
                              <span className="text-xs text-muted-foreground w-8 text-right">
                                {avg}%
                              </span>
                            </div>
                          </td>
                          <td className="p-3 text-center hidden lg:table-cell">
                            <span className="text-xs text-muted-foreground">
                              {estHours.toLocaleString()}h
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground inline" />
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Department KPIs carousel */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                Department KPIs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue={activeDepartments[0]?.id || ""}>
                <div className="overflow-x-auto -mx-1 px-1 mb-4">
                  <TabsList className="h-auto flex-wrap gap-1">
                    {activeDepartments.map((dept) => (
                      <TabsTrigger
                        key={dept.id}
                        value={dept.id}
                        className="text-xs px-2 py-1 gap-1"
                      >
                        <div
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: dept.color }}
                        />
                        {dept.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
                {activeDepartments.map((dept) => {
                  const config = workspaceConfigs[dept.id];
                  const kpis = config?.kpis || [];
                  return (
                    <TabsContent key={dept.id} value={dept.id}>
                      {kpis.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {kpis.map((kpi) => (
                            <div
                              key={kpi.label}
                              className="p-3 rounded-lg border border-border"
                            >
                              <p className="text-[11px] text-muted-foreground truncate">
                                {kpi.label}
                              </p>
                              <div className="flex items-end justify-between mt-0.5">
                                <span className="text-lg">{kpi.value}</span>
                                <span
                                  className={`flex items-center gap-0.5 text-[10px] ${
                                    kpi.trend === "up"
                                      ? "text-green-600"
                                      : kpi.trend === "down"
                                      ? "text-red-500"
                                      : "text-muted-foreground"
                                  }`}
                                >
                                  {kpi.trend === "up" && (
                                    <TrendingUp className="w-2.5 h-2.5" />
                                  )}
                                  {kpi.trend === "down" && (
                                    <TrendingDown className="w-2.5 h-2.5" />
                                  )}
                                  {kpi.trend === "neutral" && (
                                    <Minus className="w-2.5 h-2.5" />
                                  )}
                                  {kpi.change}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6 text-sm text-muted-foreground">
                          No KPIs configured
                        </div>
                      )}
                    </TabsContent>
                  );
                })}
              </Tabs>
            </CardContent>
          </Card>

          {/* Cross-Department Items: Critical + Overdue */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                Attention Required
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="critical">
                <TabsList className="mb-3">
                  <TabsTrigger value="critical" className="text-xs gap-1">
                    <Zap className="w-3 h-3" />
                    Critical ({criticalItems.length})
                  </TabsTrigger>
                  <TabsTrigger value="overdue" className="text-xs gap-1">
                    <Clock className="w-3 h-3" />
                    Overdue ({overdueItems.length})
                  </TabsTrigger>
                  <TabsTrigger value="blocked" className="text-xs gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Blocked ({blockedItems.length})
                  </TabsTrigger>
                </TabsList>

                {[
                  { key: "critical", items: criticalItems },
                  { key: "overdue", items: overdueItems },
                  { key: "blocked", items: blockedItems },
                ].map(({ key, items: tabItems }) => (
                  <TabsContent key={key} value={key}>
                    {tabItems.length === 0 ? (
                      <div className="text-center py-8 text-sm text-muted-foreground">
                        <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-green-500" />
                        No {key} items — looking good!
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
                        {tabItems.slice(0, 15).map((item) => (
                          <div
                            key={`${item.deptId}-${item.id}`}
                            className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/30 cursor-pointer transition-colors"
                            onClick={() =>
                              navigate(`/workspaces/${item.deptId}`)
                            }
                          >
                            <div
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: item.deptColor }}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate">{item.title}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {item.deptName} &middot; {item.assignee} &middot; Due{" "}
                                {formatDate(item.endDate)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Progress
                                value={item.progress}
                                className="h-1.5 w-12 hidden sm:block"
                              />
                              <Badge
                                variant="outline"
                                className="text-[9px] px-1.5"
                              >
                                {item.status}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Priority breakdown */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Open Items by Priority</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(
                  Object.entries(priorityBreakdown) as [string, number][]
                ).map(([priority, count]) => {
                  const total =
                    Object.values(priorityBreakdown).reduce(
                      (s, v) => s + v,
                      0
                    ) || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={priority} className="flex items-center gap-3">
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: PRIORITY_DOT[priority],
                        }}
                      />
                      <span className="text-xs w-14">{priority}</span>
                      <div className="flex-1 bg-muted rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: PRIORITY_DOT[priority],
                          }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground w-8 text-right">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming milestones */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Target className="w-4 h-4 text-muted-foreground" />
                Upcoming Milestones
              </CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingMilestones.length === 0 ? (
                <div className="text-center py-6 text-sm text-muted-foreground">
                  No upcoming milestones
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingMilestones.slice(0, 8).map((item) => {
                    const daysUntil = Math.ceil(
                      (new Date(item.endDate).getTime() - Date.now()) /
                        86400000
                    );
                    return (
                      <div
                        key={`${item.deptId}-${item.id}`}
                        className="flex items-start gap-2.5 cursor-pointer hover:bg-muted/30 p-2 -mx-2 rounded-lg transition-colors"
                        onClick={() =>
                          navigate(`/workspaces/${item.deptId}`)
                        }
                      >
                        <div
                          className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: item.deptColor }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm truncate">{item.title}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {item.deptName} &middot;{" "}
                            {formatDate(item.endDate)}
                          </p>
                        </div>
                        <Badge
                          variant={daysUntil <= 3 ? "destructive" : "secondary"}
                          className="text-[9px] px-1.5 shrink-0"
                        >
                          {daysUntil <= 0
                            ? "Today"
                            : `${daysUntil}d`}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent activity */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-muted-foreground" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivity.map((n) => (
                  <div key={n.id} className="flex items-start gap-2.5">
                    <div
                      className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                      style={{
                        backgroundColor:
                          n.departmentColor || "#6B7280",
                      }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm">
                        <span
                          className="text-xs"
                          style={{
                            color: n.departmentColor || "#6B7280",
                          }}
                        >
                          {n.departmentName || "System"}
                        </span>{" "}
                        — {n.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {n.message}
                      </p>
                    </div>
                  </div>
                ))}
                {recentActivity.length === 0 && (
                  <div className="text-center py-6 text-sm text-muted-foreground">
                    No recent activity
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick access */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Quick Access</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {activeDepartments.map((dept) => (
                <div
                  key={dept.id}
                  className="flex items-center gap-2.5 p-2 -mx-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => navigate(`/workspaces/${dept.id}`)}
                >
                  <div
                    className="w-7 h-7 rounded flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: dept.color + "18",
                      color: dept.color,
                    }}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm truncate block">
                      {dept.name}
                    </span>
                  </div>
                  <ArrowRight className="w-3 h-3 text-muted-foreground shrink-0" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}