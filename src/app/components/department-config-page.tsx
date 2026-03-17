import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  Building2,
  Settings,
  GitBranch,
  Workflow,
  FileText,
  Shield,
  Bell,
  BarChart3,
  DollarSign,
  Zap,
  Columns3,
  Check,
  Plus,
  X,
  Trash2,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Separator } from "./ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  STRUCTURE_TYPES,
  DEPARTMENT_COLORS,
  type Department,
  type StructureType,
} from "../data/types";
import { useAppStore } from "../hooks/useAppStore";
import { useAuth } from "../lib/auth-context";
import { toast } from "sonner";

const TABS = [
  { id: "general", label: "General", icon: Settings },
  { id: "structure", label: "Structure", icon: GitBranch },
  { id: "workflow", label: "Workflow", icon: Workflow },
  { id: "templates", label: "Templates", icon: FileText },
  { id: "permissions", label: "Permissions", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "reporting", label: "Reporting", icon: BarChart3 },
  { id: "billing", label: "Billing & Time", icon: DollarSign },
  { id: "automation", label: "Automation", icon: Zap },
  { id: "fields", label: "Custom Fields", icon: Columns3 },
];

export function DepartmentConfigPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { departments, actions } = useAppStore("departments");
  const { isAdmin, userDepartmentIds } = useAuth();
  const baseDept = departments.find((d) => d.id === id);
  const hasAccess = isAdmin || (id ? userDepartmentIds.includes(id) : false);

  const [dept, setDept] = useState<Department>(
    baseDept || departments[0]
  );
  const [saving, setSaving] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [newTaskType, setNewTaskType] = useState("");

  if (!baseDept || !hasAccess) {
    return (
      <div className="p-6 flex flex-col items-center justify-center h-full gap-4">
        <p className="text-muted-foreground">Department not found</p>
        <Button onClick={() => navigate("/departments")}>Back to Departments</Button>
      </div>
    );
  }

  const st = STRUCTURE_TYPES.find((s) => s.id === dept.structureType);

  const handleSave = async () => {
    setSaving(true);
    const result = await actions.updateDepartment(dept.id, dept);
    setSaving(false);
    if (result.success) {
      toast.success("Department settings saved");
    } else {
      toast.error(result.error.message);
    }
  };

  const update = (partial: Partial<Department>) => setDept({ ...dept, ...partial });

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/departments")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
          style={{ backgroundColor: dept.color + "20", color: dept.color }}
        >
          <Building2 className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1>{dept.name}</h1>
            <Badge variant={dept.active ? "default" : "secondary"}>
              {dept.active ? "Active" : "Archived"}
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">{dept.code} &middot; {st?.label}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/workspaces/${dept.id}`)}
          >
            Open Workspace
          </Button>
          <Button onClick={handleSave}>
            {saving ? <><Loader2 className="w-4 h-4 mr-1" /> Saving</> : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="general">
        <div className="overflow-x-auto">
          <TabsList className="mb-4 flex w-max">
            {TABS.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="gap-1.5">
                <tab.icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* General */}
        <TabsContent value="general">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Core department details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Department Name</Label>
                  <Input value={dept.name} onChange={(e) => update({ name: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Department Code</Label>
                    <Input value={dept.code} onChange={(e) => update({ code: e.target.value.toUpperCase() })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Reporting Group</Label>
                    <Input value={dept.reportingGroup} onChange={(e) => update({ reportingGroup: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea value={dept.description} onChange={(e) => update({ description: e.target.value })} rows={3} />
                </div>
                <div className="space-y-2">
                  <Label>Department Owner</Label>
                  <Input value={dept.owner} onChange={(e) => update({ owner: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Parent Department</Label>
                  <Select value={dept.parentDepartment || "none"} onValueChange={(v) => update({ parentDepartment: v === "none" ? null : v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None (Top-level)</SelectItem>
                      {departments.filter((d) => d.id !== dept.id).map((d) => (
                        <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Appearance & Settings</CardTitle>
                <CardDescription>Visual identity and toggles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Accent Color</Label>
                  <div className="flex gap-2 flex-wrap">
                    {DEPARTMENT_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => update({ color: c })}
                        className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${dept.color === c ? "border-foreground scale-110" : "border-transparent"}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Active</Label>
                    <p className="text-sm text-muted-foreground">Department is visible and operational</p>
                  </div>
                  <Switch checked={dept.active} onCheckedChange={(v) => update({ active: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Billing Enabled</Label>
                    <p className="text-sm text-muted-foreground">Allow billing and cost tracking</p>
                  </div>
                  <Switch checked={dept.billingEnabled} onCheckedChange={(v) => update({ billingEnabled: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Timesheet Required</Label>
                    <p className="text-sm text-muted-foreground">Enforce time tracking for all work</p>
                  </div>
                  <Switch checked={dept.timesheetRequired} onCheckedChange={(v) => update({ timesheetRequired: v })} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Structure */}
        <TabsContent value="structure">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Structure Type</CardTitle>
                <CardDescription>
                  Choose how work is organized in this department. This drives hierarchy, views, and workflows.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {STRUCTURE_TYPES.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => update({ structureType: s.id })}
                      className={`p-4 rounded-lg border-2 text-left cursor-pointer transition-all ${
                        dept.structureType === s.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground/30"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm">{s.label}</span>
                        {dept.structureType === s.id && (
                          <Check className="w-4 h-4 text-primary" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{s.description}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {st && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Hierarchy</CardTitle>
                    <CardDescription>Work item hierarchy for {st.label}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {st.hierarchy.map((level, i) => (
                        <div key={i} className="flex items-center gap-2" style={{ paddingLeft: i * 20 }}>
                          <div className="w-2 h-2 rounded-full bg-primary" />
                          <span className="text-sm">{level}</span>
                          {i < st.hierarchy.length - 1 && (
                            <span className="text-xs text-muted-foreground ml-auto">Level {i + 1}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Best For</CardTitle>
                    <CardDescription>Recommended use cases for this structure</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {st.bestFor.map((b) => (
                        <Badge key={b} variant="secondary">{b}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Structure Options</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Projects Required</Label>
                      <Switch defaultChecked={dept.structureType === "project-based"} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Phases / Milestones Enabled</Label>
                      <Switch defaultChecked={["project-based", "campaign-based"].includes(dept.structureType)} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Service Queues Enabled</Label>
                      <Switch defaultChecked={dept.structureType === "service-based"} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Pipeline Stages Enabled</Label>
                      <Switch defaultChecked={dept.structureType === "pipeline-based"} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Recurring Work Enabled</Label>
                      <Switch defaultChecked={dept.structureType === "operational"} />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Default Views</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {dept.defaultViews.map((v) => (
                        <Badge key={v} variant="outline">{v}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Workflow */}
        <TabsContent value="workflow">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Statuses</CardTitle>
                <CardDescription>Define the workflow statuses for this department</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {dept.defaultStatuses.map((s, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: dept.color }} />
                    <span className="text-sm flex-1">{s}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => update({ defaultStatuses: dept.defaultStatuses.filter((_, j) => j !== i) })}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input
                    placeholder="Add status..."
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newStatus) {
                        update({ defaultStatuses: [...dept.defaultStatuses, newStatus] });
                        setNewStatus("");
                      }
                    }}
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      if (newStatus) {
                        update({ defaultStatuses: [...dept.defaultStatuses, newStatus] });
                        setNewStatus("");
                      }
                    }}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Task Types</CardTitle>
                <CardDescription>Types of work items in this department</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {dept.defaultTaskTypes.map((t, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: dept.color }} />
                    <span className="text-sm flex-1">{t}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => update({ defaultTaskTypes: dept.defaultTaskTypes.filter((_, j) => j !== i) })}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input
                    placeholder="Add task type..."
                    value={newTaskType}
                    onChange={(e) => setNewTaskType(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newTaskType) {
                        update({ defaultTaskTypes: [...dept.defaultTaskTypes, newTaskType] });
                        setNewTaskType("");
                      }
                    }}
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      if (newTaskType) {
                        update({ defaultTaskTypes: [...dept.defaultTaskTypes, newTaskType] });
                        setNewTaskType("");
                      }
                    }}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Workflow Rules</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Approval Rules</Label>
                  <Textarea
                    value={dept.approvalRules}
                    onChange={(e) => update({ approvalRules: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Handover Rules</Label>
                  <Textarea placeholder="Define handover conditions between departments..." rows={2} />
                </div>
                <div className="space-y-2">
                  <Label>SLA Rules</Label>
                  <Textarea placeholder="Define SLA thresholds and escalation paths..." rows={2} />
                </div>
                <div className="space-y-2">
                  <Label>Closure Rules</Label>
                  <Textarea placeholder="Define conditions required to close work items..." rows={2} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Transitions</CardTitle>
                <CardDescription>Define allowed status transitions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {dept.defaultStatuses.map((s, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <Badge variant="outline">{s}</Badge>
                      <span className="text-muted-foreground">&rarr;</span>
                      <span className="text-muted-foreground">
                        {i < dept.defaultStatuses.length - 1
                          ? dept.defaultStatuses[i + 1]
                          : "End"}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Templates */}
        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>Templates</CardTitle>
              <CardDescription>Pre-configured project and workflow templates for this department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm">{dept.defaultTemplateSet || "Default Template"}</p>
                      <p className="text-xs text-muted-foreground">Default template set</p>
                    </div>
                  </div>
                  <Badge variant="secondary">Active</Badge>
                </div>
                <Button variant="outline" className="w-full">
                  <Plus className="w-4 h-4 mr-2" /> Add Template
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Permissions */}
        <TabsContent value="permissions">
          <Card>
            <CardHeader>
              <CardTitle>Access & Permissions</CardTitle>
              <CardDescription>Control who can access and manage this department</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Access Rules</Label>
                <Textarea
                  value={dept.accessRules}
                  onChange={(e) => update({ accessRules: e.target.value })}
                  rows={2}
                />
              </div>
              <Separator />
              <div className="space-y-3">
                <Label>Permission Profiles</Label>
                {["Admin", "Manager", "Member", "Viewer"].map((role) => (
                  <div key={role} className="flex items-center justify-between p-3 rounded-lg border border-border">
                    <div>
                      <p className="text-sm">{role}</p>
                      <p className="text-xs text-muted-foreground">
                        {role === "Admin" && "Full access to all department settings and data"}
                        {role === "Manager" && "Manage projects, assign work, view reports"}
                        {role === "Member" && "Create and update work items, log time"}
                        {role === "Viewer" && "Read-only access to department data"}
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Rules</CardTitle>
              <CardDescription>Configure alerts and notifications for this department</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Current Rules</Label>
                <Textarea
                  value={dept.notificationRules}
                  onChange={(e) => update({ notificationRules: e.target.value })}
                  rows={2}
                />
              </div>
              <Separator />
              {[
                "Status changes",
                "Assignment changes",
                "Due date approaching",
                "SLA breached",
                "Escalation triggered",
                "Approval requested",
              ].map((n) => (
                <div key={n} className="flex items-center justify-between">
                  <Label>{n}</Label>
                  <Switch defaultChecked={["Status changes", "Assignment changes", "Approval requested"].includes(n)} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reporting */}
        <TabsContent value="reporting">
          <Card>
            <CardHeader>
              <CardTitle>Reporting Configuration</CardTitle>
              <CardDescription>Configure dashboards and reports for this department</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Reporting Group</Label>
                <Input value={dept.reportingGroup} onChange={(e) => update({ reportingGroup: e.target.value })} />
              </div>
              <Separator />
              <Label>Dashboard Widgets</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {["Overview Chart", "Status Distribution", "Team Utilization", "Timeline View", "KPI Summary", "Activity Feed"].map((w) => (
                  <div key={w} className="flex items-center justify-between p-3 rounded-lg border border-border">
                    <span className="text-sm">{w}</span>
                    <Switch defaultChecked />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing & Time */}
        <TabsContent value="billing">
          <Card>
            <CardHeader>
              <CardTitle>Billing & Time Tracking</CardTitle>
              <CardDescription>Configure time and cost settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Time Tracking</Label>
                  <p className="text-sm text-muted-foreground">
                    {dept.timesheetRequired ? "Mandatory" : "Optional"}
                  </p>
                </div>
                <Switch checked={dept.timesheetRequired} onCheckedChange={(v) => update({ timesheetRequired: v })} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Billable Work Allowed</Label>
                  <p className="text-sm text-muted-foreground">Enable billing on work items</p>
                </div>
                <Switch checked={dept.billingEnabled} onCheckedChange={(v) => update({ billingEnabled: v })} />
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Billing Rate ($/hr)</Label>
                  <Input type="number" placeholder="150" />
                </div>
                <div className="space-y-2">
                  <Label>Cost Center</Label>
                  <Input placeholder="e.g. CC-1001" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Label>Approval Required for Time Entries</Label>
                <Switch defaultChecked={dept.timesheetRequired} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Automation */}
        <TabsContent value="automation">
          <Card>
            <CardHeader>
              <CardTitle>Automation Rules</CardTitle>
              <CardDescription>Set up automatic actions and triggers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-4 rounded-lg border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Auto-assign on creation</span>
                    <Switch defaultChecked />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Automatically assign new work items to the department owner
                  </p>
                </div>
                <div className="p-4 rounded-lg border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Status transition notifications</span>
                    <Switch defaultChecked />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Send notifications when items move between statuses
                  </p>
                </div>
                <div className="p-4 rounded-lg border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Due date reminders</span>
                    <Switch defaultChecked />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Send reminders 24h and 1h before due dates
                  </p>
                </div>
                <div className="p-4 rounded-lg border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Escalation rules</span>
                    <Switch />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Automatically escalate items that breach SLA thresholds
                  </p>
                </div>
                <Button variant="outline" className="w-full">
                  <Plus className="w-4 h-4 mr-2" /> Add Automation Rule
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Custom Fields */}
        <TabsContent value="fields">
          <Card>
            <CardHeader>
              <CardTitle>Custom Fields</CardTitle>
              <CardDescription>Define additional fields for work items in this department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: "Priority", type: "Select", required: true },
                  { name: "Estimated Hours", type: "Number", required: false },
                  { name: "Client Name", type: "Text", required: dept.billingEnabled },
                ].map((f) => (
                  <div key={f.name} className="flex items-center justify-between p-3 rounded-lg border border-border">
                    <div className="flex items-center gap-3">
                      <Columns3 className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm">{f.name}</p>
                        <p className="text-xs text-muted-foreground">{f.type} field</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {f.required && <Badge variant="secondary" className="text-xs">Required</Badge>}
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full">
                  <Plus className="w-4 h-4 mr-2" /> Add Custom Field
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}