import { useState } from "react";
import { useNavigate, Navigate } from "react-router";
import {
  Building2,
  Plus,
  Search,
  Copy,
  Archive,
  MoreHorizontal,
  Filter,
  Grid3X3,
  List,
  Users,
  FolderKanban,
  Loader2,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Switch } from "./ui/switch";
import { Textarea } from "./ui/textarea";
import {
  STRUCTURE_TYPES,
  DEPARTMENT_COLORS,
  type StructureType,
} from "../data/types";
import { useAppStore } from "../hooks/useAppStore";
import { useAuth } from "../lib/auth-context";
import { toast } from "sonner";
import { ConfirmDialog } from "./confirm-dialog";
import type { Department } from "../data/types";

export function DepartmentsPage() {
  const navigate = useNavigate();
  const { departments: allDepartments, actions } = useAppStore("departments");
  const { isAdmin, userDepartmentIds } = useAuth();

  // Scope departments to user's access
  const departments = isAdmin
    ? allDepartments
    : allDepartments.filter((d) => userDepartmentIds.includes(d.id));

  // Single-department users skip the listing and go straight to config
  if (!isAdmin && departments.length === 1) {
    return <Navigate to={`/departments/${departments[0].id}`} replace />;
  }

  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filterStructure, setFilterStructure] = useState<string>("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingDept, setDeletingDept] = useState<Department | null>(null);
  const [newDept, setNewDept] = useState({
    name: "",
    code: "",
    description: "",
    active: true,
    structureType: "project-based" as StructureType,
    color: DEPARTMENT_COLORS[0],
    owner: "",
    billingEnabled: false,
    timesheetRequired: false,
  });

  const filtered = departments.filter((d) => {
    const matchSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.code.toLowerCase().includes(search.toLowerCase());
    const matchStructure =
      filterStructure === "all" || d.structureType === filterStructure;
    return matchSearch && matchStructure;
  });

  const handleCreate = async () => {
    setCreating(true);
    const result = await actions.createDepartment({
      name: newDept.name || "New Department",
      code: newDept.code || "NEW",
      description: newDept.description,
      active: newDept.active,
      owner: newDept.owner || "Unassigned",
      structureType: newDept.structureType,
      color: newDept.color,
      billingEnabled: newDept.billingEnabled,
      timesheetRequired: newDept.timesheetRequired,
    });
    setCreating(false);
    if (result.success) {
      toast.success(`Department "${result.data.name}" created`);
      setShowCreateDialog(false);
      setNewDept({
        name: "", code: "", description: "", active: true,
        structureType: "project-based", color: DEPARTMENT_COLORS[0],
        owner: "", billingEnabled: false, timesheetRequired: false,
      });
    } else {
      toast.error(result.error.message);
    }
  };

  const handleClone = async (id: string) => {
    setLoadingIds((prev) => new Set(prev).add(id));
    const result = await actions.cloneDepartment(id);
    setLoadingIds((prev) => { const next = new Set(prev); next.delete(id); return next; });
    if (result.success) {
      toast.success(`Department cloned as "${result.data.name}"`);
    } else {
      toast.error(result.error.message);
    }
  };

  const handleArchive = async (id: string) => {
    setLoadingIds((prev) => new Set(prev).add(id));
    const result = await actions.toggleDepartmentActive(id);
    setLoadingIds((prev) => { const next = new Set(prev); next.delete(id); return next; });
    if (result.success) {
      toast.success(`Department ${result.data.active ? "restored" : "archived"}`);
    } else {
      toast.error(result.error.message);
    }
  };

  const handleDelete = async () => {
    if (!deletingDept) return;
    setLoadingIds((prev) => new Set(prev).add(deletingDept.id));
    const result = await actions.deleteDepartment(deletingDept.id);
    setLoadingIds((prev) => { const next = new Set(prev); next.delete(deletingDept.id); return next; });
    if (result.success) {
      toast.success(`Department "${deletingDept.name}" deleted`);
      setDeleteDialogOpen(false);
      setDeletingDept(null);
    } else {
      toast.error(result.error.message);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl mb-2">Departments</h1>
          <p className="text-muted-foreground">
            {isAdmin
              ? "Manage and configure organizational departments"
              : "Your department settings and configuration"}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Department
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search departments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterStructure} onValueChange={setFilterStructure}>
          <SelectTrigger className="w-full sm:w-52">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Structure type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Structures</SelectItem>
            {STRUCTURE_TYPES.map((st) => (
              <SelectItem key={st.id} value={st.id}>
                {st.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex border border-border rounded-lg overflow-hidden">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2 cursor-pointer ${viewMode === "grid" ? "bg-brand-primary-light text-brand-primary" : "bg-card text-muted-foreground hover:bg-muted"}`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-2 cursor-pointer ${viewMode === "list" ? "bg-brand-primary-light text-brand-primary" : "bg-card text-muted-foreground hover:bg-muted"}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid view */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((dept) => {
            const st = STRUCTURE_TYPES.find((s) => s.id === dept.structureType);
            const isLoading = loadingIds.has(dept.id);
            return (
              <Card
                key={dept.id}
                className={`cursor-pointer hover:shadow-lg transition-shadow ${!dept.active ? "opacity-60" : ""}`}
                onClick={() => navigate(`/departments/${dept.id}`)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: dept.color + "20", color: dept.color }}
                      >
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span>{dept.name}</span>
                          {!dept.active && (
                            <Badge className="text-xs bg-gray-100 text-gray-800 border-0">Archived</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{dept.code}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isLoading}>
                          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MoreHorizontal className="w-4 h-4" />}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/departments/${dept.id}`); }}>
                          Configure
                        </DropdownMenuItem>
                        {isAdmin && (
                          <>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleClone(dept.id); }}>
                              <Copy className="w-4 h-4 mr-2" /> Clone
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleArchive(dept.id); }}>
                              <Archive className="w-4 h-4 mr-2" /> {dept.active ? "Archive" : "Restore"}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setDeletingDept(dept); setDeleteDialogOpen(true); }}>
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                    {dept.description}
                  </p>

                  <div className="mt-4">
                    <Badge variant="outline" className="text-xs">
                      {st?.label}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {dept.userCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <FolderKanban className="w-3.5 h-3.5" /> {dept.projectCount}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        /* List view */
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-muted-foreground font-medium">Department</th>
                    <th className="text-left p-4 text-muted-foreground font-medium hidden md:table-cell">Structure</th>
                    <th className="text-left p-4 text-muted-foreground font-medium hidden lg:table-cell">Owner</th>
                    <th className="text-center p-4 text-muted-foreground font-medium">Users</th>
                    <th className="text-center p-4 text-muted-foreground font-medium">Projects</th>
                    <th className="text-center p-4 text-muted-foreground font-medium">Status</th>
                    <th className="text-right p-4 text-muted-foreground font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((dept) => {
                    const st = STRUCTURE_TYPES.find((s) => s.id === dept.structureType);
                    const isLoading = loadingIds.has(dept.id);
                    return (
                      <tr
                        key={dept.id}
                        className={`border-b border-border hover:bg-muted/50 cursor-pointer transition-colors ${!dept.active ? "opacity-60" : ""}`}
                        onClick={() => navigate(`/departments/${dept.id}`)}
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-8 h-8 rounded-md flex items-center justify-center shrink-0"
                              style={{ backgroundColor: dept.color + "20", color: dept.color }}
                            >
                              <Building2 className="w-4 h-4" />
                            </div>
                            <div>
                              <span>{dept.name}</span>
                              <p className="text-xs text-muted-foreground">{dept.code}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 hidden md:table-cell">
                          <Badge variant="outline" className="text-xs">{st?.label}</Badge>
                        </td>
                        <td className="p-4 hidden lg:table-cell text-muted-foreground">{dept.owner}</td>
                        <td className="p-4 text-center">{dept.userCount}</td>
                        <td className="p-4 text-center">{dept.projectCount}</td>
                        <td className="p-4 text-center">
                          {dept.active ? (
                            <Badge className="text-xs bg-brand-success-light text-brand-success border-0">Active</Badge>
                          ) : (
                            <Badge className="text-xs bg-gray-100 text-gray-800 border-0">Archived</Badge>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isLoading}>
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MoreHorizontal className="w-4 h-4" />}
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/departments/${dept.id}`); }}>
                                Configure
                              </DropdownMenuItem>
                              {isAdmin && (
                                <>
                                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleClone(dept.id); }}>
                                    <Copy className="w-4 h-4 mr-2" /> Clone
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleArchive(dept.id); }}>
                                    <Archive className="w-4 h-4 mr-2" /> {dept.active ? "Archive" : "Restore"}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setDeletingDept(dept); setDeleteDialogOpen(true); }}>
                                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Department Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Department</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Department Name</Label>
                <Input
                  value={newDept.name}
                  onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                  placeholder="e.g. Engineering"
                />
              </div>
              <div className="space-y-2">
                <Label>Department Code</Label>
                <Input
                  value={newDept.code}
                  onChange={(e) => setNewDept({ ...newDept, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. ENG"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={newDept.description}
                onChange={(e) => setNewDept({ ...newDept, description: e.target.value })}
                placeholder="What does this department do?"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Structure Type</Label>
              <Select
                value={newDept.structureType}
                onValueChange={(v) => setNewDept({ ...newDept, structureType: v as StructureType })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STRUCTURE_TYPES.map((st) => (
                    <SelectItem key={st.id} value={st.id}>
                      {st.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Department Owner</Label>
              <Input
                value={newDept.owner}
                onChange={(e) => setNewDept({ ...newDept, owner: e.target.value })}
                placeholder="e.g. Jane Smith"
              />
            </div>

            <div className="space-y-2">
              <Label>Accent Color</Label>
              <div className="flex gap-2 flex-wrap">
                {DEPARTMENT_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setNewDept({ ...newDept, color: c })}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${newDept.color === c ? "border-foreground scale-110" : "border-transparent"}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm font-medium">Billing Enabled</p>
                <p className="text-xs text-muted-foreground">Track billable hours for this department</p>
              </div>
              <Switch
                checked={newDept.billingEnabled}
                onCheckedChange={(v) => setNewDept({ ...newDept, billingEnabled: v })}
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm font-medium">Timesheet Required</p>
                <p className="text-xs text-muted-foreground">Require timesheet entries from team members</p>
              </div>
              <Switch
                checked={newDept.timesheetRequired}
                onCheckedChange={(v) => setNewDept({ ...newDept, timesheetRequired: v })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={!newDept.name || creating}>
              {creating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Department Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Department"
        description="Are you sure you want to delete this department? This action cannot be undone."
        onConfirm={handleDelete}
      />
    </div>
  );
}