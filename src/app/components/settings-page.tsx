import { useState } from "react";
import {
  Settings,
  Building2,
  Shield,
  Save,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Switch } from "./ui/switch";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";
import { STRUCTURE_TYPES } from "../data/types";
import { useAppStore } from "../hooks/useAppStore";
import { useAuth } from "../lib/auth-context";
import { toast } from "sonner";
import { useNavigate } from "react-router";

export function SettingsPage() {
  const { settings, actions } = useAppStore("settings");
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [localSettings, setLocalSettings] = useState({ ...settings });

  // Admin-only guard (after all hooks)
  if (!isAdmin) {
    return (
      <div className="p-6 flex flex-col items-center justify-center h-full gap-4">
        <p className="text-muted-foreground">You don't have access to this page.</p>
        <Button onClick={() => navigate("/")}>Back to Dashboard</Button>
      </div>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    const result = await actions.updateSettings(localSettings);
    setSaving(false);
    if (result.success) {
      toast.success("Settings saved successfully");
    } else {
      toast.error(result.error.message);
    }
  };

  const handleToggle = (key: keyof typeof localSettings, value: boolean) => {
    setLocalSettings({ ...localSettings, [key]: value });
  };

  return (
    <div className="p-8 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Platform Settings</h1>
          <p className="text-muted-foreground">
            Global configuration for the work management platform
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Settings
        </Button>
      </div>

      <Card className="border-l-4 border-l-brand-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-brand-primary" />
            Organization
          </CardTitle>
          <CardDescription>General organization settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Organization Name</Label>
              <Input
                value={localSettings.organizationName}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, organizationName: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Default Timezone</Label>
              <Input
                value={localSettings.defaultTimezone}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, defaultTimezone: e.target.value })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-brand-warning">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-brand-warning" />
            Department Defaults
          </CardTitle>
          <CardDescription>Default settings applied to new departments</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <p className="text-sm font-medium">Allow Custom Departments</p>
              <p className="text-xs text-muted-foreground">Admins can create new departments at any time</p>
            </div>
            <Switch
              checked={localSettings.allowCustomDepartments}
              onCheckedChange={(v) => handleToggle("allowCustomDepartments", v)}
            />
          </div>
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <p className="text-sm font-medium">Allow Custom Structure Types</p>
              <p className="text-xs text-muted-foreground">Enable the Custom structure type option</p>
            </div>
            <Switch
              checked={localSettings.allowCustomStructures}
              onCheckedChange={(v) => handleToggle("allowCustomStructures", v)}
            />
          </div>
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <p className="text-sm font-medium">Cross-Department Assignments</p>
              <p className="text-xs text-muted-foreground">Users can be assigned to multiple departments</p>
            </div>
            <Switch
              checked={localSettings.crossDepartmentAssignments}
              onCheckedChange={(v) => handleToggle("crossDepartmentAssignments", v)}
            />
          </div>
          <Separator />
          <Label>Available Structure Types</Label>
          <div className="flex flex-wrap gap-2">
            {STRUCTURE_TYPES.map((st) => (
              <Badge key={st.id} variant="secondary">{st.label}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-brand-success">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-brand-success" />
            Data & Privacy
          </CardTitle>
          <CardDescription>Data management and extensibility settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
            <Shield className="h-5 w-5 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Data-Driven Departments</p>
              <p className="text-sm font-medium">Departments and structures are metadata-driven</p>
            </div>
            <Badge
              variant="outline"
              className="text-brand-success border-brand-success-mid bg-brand-success-light text-xs"
            >
              Enforced
            </Badge>
          </div>
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
            <Shield className="h-5 w-5 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Dynamic Extensibility</p>
              <p className="text-sm font-medium">New departments can be added without code changes</p>
            </div>
            <Badge
              variant="outline"
              className="text-brand-success border-brand-success-mid bg-brand-success-light text-xs"
            >
              Enforced
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}