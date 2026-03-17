import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  Building2,
  Plus,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Minus,
  Settings,
  LayoutGrid,
  List,
  Calendar,
  GanttChart as GanttIcon,
  KanbanSquare,
  Filter,
  Clock,
  Pencil,
  Trash2,
  MoreHorizontal,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  STRUCTURE_TYPES,
} from "../data/types";
import { useAppStore } from "../hooks/useAppStore";
import { useAuth } from "../lib/auth-context";
import { GanttChart } from "./gantt-chart";
import { CalendarView } from "./calendar-view";
import { TimelineView } from "./timeline-view";
import { WorkItemDialog } from "./work-item-dialog";
import { ConfirmDialog } from "./confirm-dialog";
import type { WorkItem } from "../data/mock-work-items";
import { toast } from "sonner";

const VIEW_ICONS: Record<string, typeof LayoutGrid> = {
  Board: KanbanSquare,
  List: List,
  Calendar: Calendar,
  Gantt: GanttIcon,
  Pipeline: BarChart3,
  Queue: List,
  Roadmap: GanttIcon,
  Dashboard: LayoutGrid,
  Timeline: Clock,
  Backlog: List,
};

const PRIORITY_COLORS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700",
  High: "bg-orange-100 text-orange-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-green-100 text-green-700",
};

const PRIORITY_DOT: Record<string, string> = {
  Critical: "#EF4444",
  High: "#F97316",
  Medium: "#EAB308",
  Low: "#22C55E",
};

export function WorkspacePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { departments, workItems: allWorkItems, workspaceConfigs, reads, actions } = useAppStore("departments", "workItems", "workspaceConfigs");
  const { isAdmin, userDepartmentIds } = useAuth();
  const dept = departments.find((d) => d.id === id);

  // Access check: non-admins can only view their departments
  const hasAccess = isAdmin || (id ? userDepartmentIds.includes(id) : false);

  const workspace = id ? workspaceConfigs[id] : undefined;
  const st = dept ? STRUCTURE_TYPES.find((s) => s.id === dept.structureType) : undefined;

  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const terminology = workspace?.terminology || { project: "Project", task: "Task", phase: "Phase" };
  const kpis = workspace?.kpis || [];
  const widgets = workspace?.widgets || [];
  const actionButtons = workspace?.actionButtons || ["New Item"];
  const allItems = dept ? (allWorkItems[dept.id] || []) : [];
  const calendarEvents = useMemo(() => dept ? reads.getCalendarEvents(dept.id) : [], [dept?.id, reads]);

  // Extract unique assignees
  const assignees = useMemo(() => {
    const set = new Set(allItems.map((i) => i.assignee));
    return Array.from(set).sort();
  }, [allItems]);

  // Filter items
  const items = useMemo(() => {
    return allItems.filter((item) => {
      if (assigneeFilter !== "all" && item.assignee !== assigneeFilter) return false;
      if (priorityFilter !== "all" && item.priority !== priorityFilter) return false;
      return true;
    });
  }, [allItems, assigneeFilter, priorityFilter]);

  // Determine available views — ensure Gantt, Calendar, Timeline are always present
  const availableViews = useMemo(() => {
    if (!dept) return [];
    const views = [...dept.defaultViews];
    const required = ["Board", "Gantt", "Timeline", "Calendar", "List"];
    for (const v of required) {
      if (!views.includes(v)) views.push(v);
    }
    return views;
  }, [dept?.defaultViews]);

  // Stats
  const completedCount = items.filter((i) => i.progress === 100).length;
  const avgProgress = items.length > 0 ? Math.round(items.reduce((s, i) => s + i.progress, 0) / items.length) : 0;
  const blockedCount = items.filter((i) => i.status === "Blocked" || i.status === "Waiting" || i.status === "On Hold").length;

  // ── CRUD State ────────────────────────────────────────
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [itemDialogMode, setItemDialogMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<WorkItem | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<WorkItem | null>(null);
  const [createForStatus, setCreateForStatus] = useState<string | null>(null);

  const openCreateDialog = (presetStatus?: string) => {
    setItemDialogMode("create");
    setEditingItem(null);
    setCreateForStatus(presetStatus || null);
    setItemDialogOpen(true);
  };

  const openEditDialog = (item: WorkItem) => {
    setItemDialogMode("edit");
    setEditingItem(item);
    setItemDialogOpen(true);
  };

  const openDeleteDialog = (item: WorkItem) => {
    setDeletingItem(item);
    setDeleteDialogOpen(true);
  };

  const handleSaveItem = async (data: Omit<WorkItem, "id">) => {
    if (!dept) return;
    if (itemDialogMode === "create") {
      const finalData = createForStatus ? { ...data, status: createForStatus } : data;
      const result = await actions.createWorkItem(dept.id, finalData);
      if (result.success) {
        toast.success(`${terminology.task || "Item"} created`);
      } else {
        toast.error(result.error.message);
      }
    } else if (editingItem) {
      const result = await actions.updateWorkItem(dept.id, editingItem.id, data);
      if (result.success) {
        toast.success(`${terminology.task || "Item"} updated`);
      } else {
        toast.error(result.error.message);
      }
    }
    setCreateForStatus(null);
  };

  const handleDeleteItem = async () => {
    if (!dept || !deletingItem) return;
    const result = await actions.deleteWorkItem(dept.id, deletingItem.id);
    if (result.success) {
      toast.success(`${terminology.task || "Item"} deleted`);
    } else {
      toast.error(result.error.message);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  if (!dept || !hasAccess) {
    return (
      <div className="p-6 flex flex-col items-center justify-center h-full gap-4">
        <p className="text-muted-foreground">Workspace not found</p>
        <Button onClick={() => navigate("/workspaces")}>Back to Workspaces</Button>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="p-6 max-w-[1400px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/workspaces")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: dept.color + "20", color: dept.color }}
          >
            <Building2 className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h1>{dept.name} Workspace</h1>
            <p className="text-muted-foreground text-sm">
              {st?.label} &middot; {dept.userCount} users &middot; {dept.projectCount} {terminology.project?.toLowerCase()}s
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {actionButtons.slice(0, 2).map((btn) => (
              <Button key={btn} variant={btn === actionButtons[0] ? "default" : "outline"} size="sm"
                onClick={() => openCreateDialog()}
              >
                {btn === actionButtons[0] && <Plus className="w-4 h-4 mr-1" />}
                {btn}
              </Button>
            ))}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(`/departments/${dept.id}`)}
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* KPIs */}
        {kpis.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((kpi) => (
              <Card key={kpi.label}>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">{kpi.label}</p>
                  <div className="flex items-end justify-between mt-1">
                    <span className="text-2xl">{kpi.value}</span>
                    <span
                      className={`flex items-center gap-0.5 text-xs ${
                        kpi.trend === "up"
                          ? "text-green-600"
                          : kpi.trend === "down"
                          ? "text-red-500"
                          : "text-muted-foreground"
                      }`}
                    >
                      {kpi.trend === "up" && <TrendingUp className="w-3 h-3" />}
                      {kpi.trend === "down" && <TrendingDown className="w-3 h-3" />}
                      {kpi.trend === "neutral" && <Minus className="w-3 h-3" />}
                      {kpi.change}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Filter className="w-4 h-4" />
            Filters:
          </div>
          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger className="w-40 h-8 text-xs">
              <SelectValue placeholder="Assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Assignees</SelectItem>
              {assignees.map((a) => (
                <SelectItem key={a} value={a}>{a}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="Critical">Critical</SelectItem>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>
          <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
            <span>{items.length} items</span>
            <span>&middot;</span>
            <span>{completedCount} complete</span>
            <span>&middot;</span>
            <span>{avgProgress}% avg progress</span>
            {blockedCount > 0 && (
              <>
                <span>&middot;</span>
                <span className="text-red-500">{blockedCount} blocked</span>
              </>
            )}
          </div>
        </div>

        {/* Content area with views */}
        <Tabs defaultValue={availableViews[0]?.toLowerCase() || "board"}>
          <div className="overflow-x-auto">
            <TabsList className="mb-1">
              {availableViews.map((view) => {
                const Icon = VIEW_ICONS[view] || LayoutGrid;
                return (
                  <TabsTrigger key={view} value={view.toLowerCase()} className="gap-1.5">
                    <Icon className="w-3.5 h-3.5" />
                    {view}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          {/* Board View */}
          <TabsContent value="board">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-2">
              {dept.defaultStatuses.map((status) => {
                const statusItems = items.filter((item) => item.status === status);
                return (
                  <div key={status} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: dept.color }} />
                        <span className="text-sm">{status}</span>
                        <Badge variant="secondary" className="text-xs h-5 px-1.5">
                          {statusItems.length}
                        </Badge>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6"
                        onClick={() => openCreateDialog(status)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {statusItems.map((item) => (
                        <Card key={item.id} className="cursor-pointer hover:shadow-sm transition-shadow group/card">
                          <CardContent className="p-3">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <p className="text-sm flex-1">{item.title}</p>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <button className="opacity-0 group-hover/card:opacity-100 transition-opacity p-0.5 rounded hover:bg-muted shrink-0">
                                    <MoreHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
                                  </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => openEditDialog(item)}>
                                    <Pencil className="w-3.5 h-3.5 mr-2" /> Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="text-destructive focus:bg-destructive/10" onClick={() => openDeleteDialog(item)}>
                                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                              {item.description}
                            </p>
                            <div className="flex items-center gap-2 mb-2">
                              <Progress value={item.progress} className="h-1.5 flex-1" />
                              <span className="text-[10px] text-muted-foreground">{item.progress}%</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex gap-1">
                                {item.tags.slice(0, 2).map((tag) => (
                                  <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                              <Tooltip>
                                <TooltipTrigger>
                                  <span className="text-xs text-muted-foreground">{item.assignee}</span>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p className="text-xs">{formatDate(item.startDate)} → {formatDate(item.endDate)}</p>
                                  {item.estimatedHours && <p className="text-xs">{item.estimatedHours}h estimated</p>}
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                      {statusItems.length === 0 && (
                        <div className="border border-dashed border-border rounded-lg p-4 text-center text-xs text-muted-foreground">
                          No items
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Unmatched items */}
            {items.filter((item) => !dept.defaultStatuses.includes(item.status)).length > 0 && (
              <div className="mt-6">
                <h3 className="mb-3">Other {terminology.task}s</h3>
                <div className="space-y-2">
                  {items
                    .filter((item) => !dept.defaultStatuses.includes(item.status))
                    .map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer">
                        <Badge variant="outline" className="text-xs shrink-0">{item.status}</Badge>
                        <span className="text-sm flex-1 truncate">{item.title}</span>
                        <Progress value={item.progress} className="h-1.5 w-20 hidden sm:block" />
                        <span className="text-[10px] text-muted-foreground hidden sm:block">{item.progress}%</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_COLORS[item.priority] || "bg-gray-100"}`}>
                          {item.priority}
                        </span>
                        <span className="text-xs text-muted-foreground hidden md:block">{item.assignee}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Gantt View */}
          <TabsContent value="gantt">
            <div className="mt-2">
              <GanttChart items={items} deptColor={dept.color} terminology={terminology} />
            </div>
          </TabsContent>

          {/* Timeline / Roadmap View */}
          {["timeline", "roadmap"].map((viewKey) => (
            <TabsContent key={viewKey} value={viewKey}>
              <div className="mt-2">
                <TimelineView items={items} deptColor={dept.color} terminology={terminology} />
              </div>
            </TabsContent>
          ))}

          {/* Calendar View */}
          <TabsContent value="calendar">
            <div className="mt-2">
              <CalendarView events={calendarEvents} deptColor={dept.color} />
            </div>
          </TabsContent>

          {/* List View */}
          <TabsContent value="list">
            <Card className="mt-2">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-3 text-muted-foreground">{terminology.task}</th>
                        <th className="text-left p-3 text-muted-foreground">Status</th>
                        <th className="text-left p-3 text-muted-foreground hidden sm:table-cell">Priority</th>
                        <th className="text-left p-3 text-muted-foreground hidden md:table-cell">Assignee</th>
                        <th className="text-left p-3 text-muted-foreground hidden lg:table-cell">Dates</th>
                        <th className="text-left p-3 text-muted-foreground hidden lg:table-cell">Progress</th>
                        <th className="text-left p-3 text-muted-foreground hidden xl:table-cell">Type</th>
                        <th className="text-right p-3 text-muted-foreground w-12"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => (
                        <tr key={item.id} className="border-b border-border hover:bg-muted/50 cursor-pointer group">
                          <td className="p-3">
                            <div>
                              <span>{item.title}</span>
                              <div className="flex gap-1 mt-0.5">
                                {item.tags.slice(0, 2).map((tag) => (
                                  <span key={tag} className="text-[10px] px-1 py-0 rounded bg-muted text-muted-foreground">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <Badge variant="outline" className="text-xs">{item.status}</Badge>
                          </td>
                          <td className="p-3 hidden sm:table-cell">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_COLORS[item.priority] || "bg-gray-100"}`}>
                              {item.priority}
                            </span>
                          </td>
                          <td className="p-3 hidden md:table-cell text-muted-foreground">{item.assignee}</td>
                          <td className="p-3 hidden lg:table-cell">
                            <span className="text-xs text-muted-foreground">
                              {formatDate(item.startDate)} → {formatDate(item.endDate)}
                            </span>
                          </td>
                          <td className="p-3 hidden lg:table-cell">
                            <div className="flex items-center gap-2">
                              <Progress value={item.progress} className="h-1.5 w-16" />
                              <span className="text-xs text-muted-foreground">{item.progress}%</span>
                            </div>
                          </td>
                          <td className="p-3 hidden xl:table-cell">
                            <Badge variant="secondary" className="text-[10px]">{item.type}</Badge>
                          </td>
                          <td className="p-3 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-muted">
                                  <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => openEditDialog(item)}>
                                  <Pencil className="w-3.5 h-3.5 mr-2" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive focus:bg-destructive/10" onClick={() => openDeleteDialog(item)}>
                                  <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pipeline View */}
          <TabsContent value="pipeline">
            <div className="mt-2">
              <div className="flex gap-1 overflow-x-auto pb-4">
                {dept.defaultStatuses.map((status, idx) => {
                  const statusItems = items.filter((item) => item.status === status);
                  return (
                    <div key={status} className="min-w-[200px] flex-1">
                      <div
                        className="text-center py-2 mb-3 rounded-t-lg text-xs text-white relative"
                        style={{
                          backgroundColor: dept.color,
                          opacity: 0.5 + (idx / dept.defaultStatuses.length) * 0.5,
                        }}
                      >
                        {status}
                        <Badge variant="secondary" className="absolute -top-2 -right-1 text-[9px] h-4 px-1">
                          {statusItems.length}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {statusItems.map((item) => (
                          <div
                            key={item.id}
                            className="p-2.5 rounded-lg border border-border bg-card hover:shadow-sm cursor-pointer transition-shadow"
                          >
                            <p className="text-xs mb-1">{item.title}</p>
                            <p className="text-[10px] text-muted-foreground line-clamp-1 mb-1.5">{item.description}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-muted-foreground">{item.assignee}</span>
                              <div
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: PRIORITY_DOT[item.priority] }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          {/* Queue View */}
          <TabsContent value="queue">
            <div className="mt-2 space-y-4">
              {["Critical", "High", "Medium", "Low"].map((priority) => {
                const pItems = items.filter((i) => i.priority === priority);
                if (pItems.length === 0) return null;
                return (
                  <div key={priority}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PRIORITY_DOT[priority] }} />
                      <span className="text-sm">{priority} Priority</span>
                      <Badge variant="secondary" className="text-xs">{pItems.length}</Badge>
                    </div>
                    <Card>
                      <CardContent className="p-0">
                        {pItems.map((item, idx) => (
                          <div
                            key={item.id}
                            className={`flex items-center gap-3 p-3 hover:bg-muted/30 cursor-pointer ${
                              idx < pItems.length - 1 ? "border-b border-border/50" : ""
                            }`}
                          >
                            <Badge variant="outline" className="text-[10px] shrink-0">{item.status}</Badge>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate">{item.title}</p>
                              <p className="text-[10px] text-muted-foreground truncate">{item.description}</p>
                            </div>
                            <span className="text-xs text-muted-foreground hidden sm:block">{item.assignee}</span>
                            <span className="text-[10px] text-muted-foreground hidden md:block">
                              {formatDate(item.endDate)}
                            </span>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          {/* Backlog View */}
          <TabsContent value="backlog">
            <div className="mt-2 space-y-4">
              {items.filter((i) => i.progress === 0).length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm">Not Started ({items.filter((i) => i.progress === 0).length})</h3>
                  <div className="space-y-1.5">
                    {items.filter((i) => i.progress === 0).map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 cursor-pointer">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PRIORITY_DOT[item.priority] }} />
                        <span className="text-sm flex-1 truncate">{item.title}</span>
                        <Badge variant="secondary" className="text-[10px]">{item.type}</Badge>
                        <span className="text-xs text-muted-foreground hidden sm:block">{item.assignee}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {items.filter((i) => i.progress > 0 && i.progress < 100).length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm">In Progress ({items.filter((i) => i.progress > 0 && i.progress < 100).length})</h3>
                  <div className="space-y-1.5">
                    {items.filter((i) => i.progress > 0 && i.progress < 100).map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 cursor-pointer">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PRIORITY_DOT[item.priority] }} />
                        <span className="text-sm flex-1 truncate">{item.title}</span>
                        <Progress value={item.progress} className="h-1.5 w-16 hidden sm:block" />
                        <span className="text-[10px] text-muted-foreground">{item.progress}%</span>
                        <span className="text-xs text-muted-foreground hidden md:block">{item.assignee}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {items.filter((i) => i.progress === 100).length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm text-muted-foreground">Done ({items.filter((i) => i.progress === 100).length})</h3>
                  <div className="space-y-1.5">
                    {items.filter((i) => i.progress === 100).map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 rounded-lg border border-border/50 text-muted-foreground hover:bg-muted/30 cursor-pointer">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-sm flex-1 truncate line-through">{item.title}</span>
                        <Badge variant="secondary" className="text-[10px]">{item.type}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Dashboard View */}
          <TabsContent value="dashboard">
            <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Status distribution */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Status Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2.5">
                    {dept.defaultStatuses.map((status) => {
                      const count = items.filter((i) => i.status === status).length;
                      const pct = items.length > 0 ? (count / items.length) * 100 : 0;
                      return (
                        <div key={status} className="flex items-center gap-3">
                          <span className="text-xs w-24 truncate">{status}</span>
                          <div className="flex-1 bg-muted rounded-full h-2">
                            <div
                              className="h-2 rounded-full transition-all"
                              style={{ width: `${pct}%`, backgroundColor: dept.color }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground w-6 text-right">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Widgets */}
              {widgets.map((widget) => (
                <Card key={widget}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">{widget}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-32 rounded-lg bg-muted/30 border border-dashed border-border flex items-center justify-center text-sm text-muted-foreground">
                      {widget}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Team workload */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Team Workload</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2.5">
                    {assignees.map((assignee) => {
                      const aItems = allItems.filter((i) => i.assignee === assignee);
                      const totalHours = aItems.reduce((s, i) => s + (i.estimatedHours || 0), 0);
                      const completedPct = aItems.length > 0
                        ? Math.round(aItems.filter((i) => i.progress === 100).length / aItems.length * 100)
                        : 0;
                      return (
                        <div key={assignee} className="flex items-center gap-3">
                          <span className="text-xs w-20 truncate">{assignee}</span>
                          <div className="flex-1 bg-muted rounded-full h-2">
                            <div
                              className="h-2 rounded-full"
                              style={{ width: `${Math.min(100, completedPct)}%`, backgroundColor: dept.color }}
                            />
                          </div>
                          <span className="text-[10px] text-muted-foreground w-12 text-right">{aItems.length} items</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* ── CRUD Dialogs ──────────────────────────────────── */}
      <WorkItemDialog
        open={itemDialogOpen}
        onOpenChange={setItemDialogOpen}
        mode={itemDialogMode}
        item={editingItem}
        statuses={dept.defaultStatuses}
        taskTypes={dept.defaultTaskTypes}
        assignees={assignees}
        terminology={terminology}
        deptColor={dept.color}
        onSave={handleSaveItem}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={`Delete ${terminology.task || "Item"}`}
        description={`Are you sure you want to delete "${deletingItem?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDeleteItem}
      />
    </TooltipProvider>
  );
}