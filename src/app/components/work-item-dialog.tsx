import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Switch } from "./ui/switch";
import type { WorkItem } from "../data/mock-work-items";

interface WorkItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  item?: WorkItem | null;
  statuses: string[];
  taskTypes: string[];
  assignees: string[];
  terminology: Record<string, string>;
  deptColor: string;
  onSave: (data: Omit<WorkItem, "id">) => Promise<void>;
}

const PRIORITIES: WorkItem["priority"][] = ["Critical", "High", "Medium", "Low"];

function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

function futureStr(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

const EMPTY_ITEM: Omit<WorkItem, "id"> = {
  title: "",
  status: "",
  assignee: "",
  priority: "Medium",
  startDate: todayStr(),
  endDate: futureStr(14),
  progress: 0,
  type: "",
  description: "",
  tags: [],
  dependencies: [],
  milestone: false,
  estimatedHours: 0,
  billableHours: 0,
};

export function WorkItemDialog({
  open,
  onOpenChange,
  mode,
  item,
  statuses,
  taskTypes,
  assignees,
  terminology,
  deptColor,
  onSave,
}: WorkItemDialogProps) {
  const [form, setForm] = useState<Omit<WorkItem, "id">>({ ...EMPTY_ITEM });
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (mode === "edit" && item) {
        const { id: _, ...rest } = item as WorkItem;
        setForm({ ...rest });
      } else {
        setForm({
          ...EMPTY_ITEM,
          status: statuses[0] || "To Do",
          type: taskTypes[0] || "Task",
          assignee: assignees[0] || "",
        });
      }
      setTagInput("");
    }
  }, [open, mode, item, statuses, taskTypes, assignees]);

  const update = (partial: Partial<Omit<WorkItem, "id">>) =>
    setForm((prev) => ({ ...prev, ...partial }));

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !form.tags.includes(tag)) {
      update({ tags: [...form.tags, tag] });
    }
    setTagInput("");
  };

  const removeTag = (tag: string) =>
    update({ tags: form.tags.filter((t) => t !== tag) });

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(form);
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  const taskLabel = terminology.task || "Item";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? `New ${taskLabel}` : `Edit ${taskLabel}`}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? `Add a new ${taskLabel.toLowerCase()} to this workspace.`
              : `Update the details of this ${taskLabel.toLowerCase()}.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label>Title *</Label>
            <Input
              value={form.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder={`e.g. ${taskLabel} title`}
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="What needs to be done?"
              rows={3}
            />
          </div>

          {/* Row: Status, Type, Priority */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => update({ status: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={form.type}
                onValueChange={(v) => update({ type: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {taskTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) =>
                  update({ priority: v as WorkItem["priority"] })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row: Assignee */}
          <div className="space-y-1.5">
            <Label>Assignee</Label>
            <div className="flex gap-2">
              <Select
                value={form.assignee}
                onValueChange={(v) => update({ assignee: v })}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select assignee" />
                </SelectTrigger>
                <SelectContent>
                  {assignees.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                className="flex-1"
                value={
                  assignees.includes(form.assignee) ? "" : form.assignee
                }
                onChange={(e) => update({ assignee: e.target.value })}
                placeholder="Or type a name"
              />
            </div>
          </div>

          {/* Row: Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) => update({ startDate: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>End Date</Label>
              <Input
                type="date"
                value={form.endDate}
                onChange={(e) => update({ endDate: e.target.value })}
              />
            </div>
          </div>

          {/* Row: Progress, Estimated Hours, Billable Hours */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Progress (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={form.progress}
                onChange={(e) =>
                  update({
                    progress: Math.min(
                      100,
                      Math.max(0, parseInt(e.target.value) || 0)
                    ),
                  })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Estimated Hours</Label>
              <Input
                type="number"
                min={0}
                value={form.estimatedHours || ""}
                onChange={(e) =>
                  update({
                    estimatedHours: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Billable Hours</Label>
              <Input
                type="number"
                min={0}
                value={form.billableHours || ""}
                onChange={(e) =>
                  update({
                    billableHours: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add a tag..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addTag}
                disabled={!tagInput.trim()}
              >
                Add
              </Button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {form.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border border-border cursor-pointer hover:bg-destructive/10 hover:border-destructive/30 transition-colors"
                    onClick={() => removeTag(tag)}
                    style={{
                      backgroundColor: deptColor + "10",
                      borderColor: deptColor + "30",
                    }}
                  >
                    {tag}
                    <span className="text-muted-foreground">&times;</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Milestone toggle */}
          <div className="flex items-center justify-between p-3 rounded-lg border border-border">
            <div>
              <p className="text-sm">Milestone</p>
              <p className="text-xs text-muted-foreground">
                Mark as a key milestone or checkpoint
              </p>
            </div>
            <Switch
              checked={form.milestone || false}
              onCheckedChange={(v) => update({ milestone: v })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!form.title.trim() || saving}
          >
            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {mode === "create" ? `Create ${taskLabel}` : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
