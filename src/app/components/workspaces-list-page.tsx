import { useNavigate, Navigate } from "react-router";
import { Building2, ArrowRight, Users, FolderKanban } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { useAppStore } from "../hooks/useAppStore";
import { useAuth } from "../lib/auth-context";
import { STRUCTURE_TYPES } from "../data/types";

export function WorkspacesListPage() {
  const navigate = useNavigate();
  const { activeDepartments: allActive, workspaceConfigs } = useAppStore("departments", "workspaceConfigs");
  const { isAdmin, userDepartmentIds } = useAuth();

  const activeDepartments = isAdmin
    ? allActive
    : allActive.filter((d) => userDepartmentIds.includes(d.id));

  // Single-department users skip the listing and go straight to the workspace
  if (!isAdmin && activeDepartments.length === 1) {
    return <Navigate to={`/workspaces/${activeDepartments[0].id}`} replace />;
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Workspaces</h1>
        <p className="text-muted-foreground">
          Access department-specific workspaces with tailored views and tools
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeDepartments.map((dept) => {
          const st = STRUCTURE_TYPES.find((s) => s.id === dept.structureType);
          const workspace = workspaceConfigs[dept.id];
          const kpis = workspace?.kpis || [];

          return (
            <Card
              key={dept.id}
              className="cursor-pointer hover:shadow-lg transition-shadow group"
              onClick={() => navigate(`/workspaces/${dept.id}`)}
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
                      <span>{dept.name}</span>
                      <p className="text-sm text-muted-foreground">{st?.label}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {kpis.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {kpis.slice(0, 2).map((kpi) => (
                      <div key={kpi.label} className="p-2 rounded-md bg-muted/50">
                        <p className="text-xs text-muted-foreground truncate">{kpi.label}</p>
                        <p className="text-sm mt-0.5 font-semibold">{kpi.value}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {dept.userCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <FolderKanban className="w-3.5 h-3.5" /> {dept.projectCount}
                  </span>
                  <div className="ml-auto flex gap-1">
                    {dept.defaultViews.slice(0, 3).map((v) => (
                      <Badge key={v} variant="secondary" className="text-[10px] px-1.5 py-0">
                        {v}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}