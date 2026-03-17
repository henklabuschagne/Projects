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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Switch } from "./ui/switch";
import { Badge } from "./ui/badge";
import type { AppUser } from "../lib/appStore";
import type { Department } from "../data/types";

interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  user?: AppUser | null;
  departments: Department[];
  onSave: (data: Omit<AppUser, "id">) => Promise<void>;
}

const ROLES = [
  "Admin",
  "Department Head",
  "Director",
  "Manager",
  "Team Lead",
  "Product Lead",
  "Designer",
  "Analyst",
  "Project Manager",
  "HR Director",
  "PMO Director",
  "Admin Lead",
  "Sales Rep",
  "BD Manager",
  "CS Manager",
  "Implementation Lead",
  "DevOps Engineer",
  "Member",
  "Viewer",
];

function makeAvatar(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const EMPTY: Omit<AppUser, "id"> = {
  name: "",
  email: "",
  role: "Member",
  departments: [],
  avatar: "",
  active: true,
};

export function UserDialog({
  open,
  onOpenChange,
  mode,
  user,
  departments,
  onSave,
}: UserDialogProps) {
  const [form, setForm] = useState<Omit<AppUser, "id">>({ ...EMPTY });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (mode === "edit" && user) {
        const { id: _, ...rest } = user;
        setForm({ ...rest });
      } else {
        setForm({ ...EMPTY });
      }
    }
  }, [open, mode, user]);

  const update = (partial: Partial<Omit<AppUser, "id">>) =>
    setForm((prev) => ({ ...prev, ...partial }));

  const toggleDept = (deptId: string) => {
    const next = form.departments.includes(deptId)
      ? form.departments.filter((d) => d !== deptId)
      : [...form.departments, deptId];
    update({ departments: next });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        ...form,
        avatar: form.avatar || makeAvatar(form.name || "U"),
      });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  const activeDepts = departments.filter((d) => d.active);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Add New User" : "Edit User"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Create a new user and assign them to departments."
              : "Update user information and department assignments."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Name */}
          <div className="space-y-1.5">
            <Label>Full Name *</Label>
            <Input
              value={form.name}
              onChange={(e) => {
                update({
                  name: e.target.value,
                  avatar: makeAvatar(e.target.value),
                });
              }}
              placeholder="e.g. John Smith"
            />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label>Email *</Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => update({ email: e.target.value })}
              placeholder="e.g. john@company.com"
            />
          </div>

          {/* Role */}
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select
              value={form.role}
              onValueChange={(v) => update({ role: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Departments */}
          <div className="space-y-1.5">
            <Label>
              Departments{" "}
              <span className="text-xs text-muted-foreground">
                (click to toggle)
              </span>
            </Label>
            <div className="flex flex-wrap gap-1.5 p-3 rounded-lg border border-border min-h-[48px]">
              {activeDepts.map((dept) => {
                const selected = form.departments.includes(dept.id);
                return (
                  <Badge
                    key={dept.id}
                    variant={selected ? "default" : "outline"}
                    className="cursor-pointer transition-colors text-xs"
                    style={
                      selected
                        ? {
                            backgroundColor: dept.color,
                            borderColor: dept.color,
                            color: "#fff",
                          }
                        : {
                            borderColor: dept.color + "50",
                            color: dept.color,
                          }
                    }
                    onClick={() => toggleDept(dept.id)}
                  >
                    {dept.name}
                  </Badge>
                );
              })}
            </div>
            {form.departments.length === 0 && (
              <p className="text-xs text-muted-foreground">
                Select at least one department
              </p>
            )}
          </div>

          {/* Active toggle */}
          <div className="flex items-center justify-between p-3 rounded-lg border border-border">
            <div>
              <p className="text-sm">Active</p>
              <p className="text-xs text-muted-foreground">
                User can log in and access the platform
              </p>
            </div>
            <Switch
              checked={form.active}
              onCheckedChange={(v) => update({ active: v })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={
              !form.name.trim() ||
              !form.email.trim() ||
              form.departments.length === 0 ||
              saving
            }
          >
            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {mode === "create" ? "Add User" : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
