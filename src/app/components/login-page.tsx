import { useState } from "react";
import { Building2, LogIn, Shield, Users } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { useAuth } from "../lib/auth-context";
import { appStore } from "../lib/appStore";

export function LoginPage() {
  const { login } = useAuth();
  const [search, setSearch] = useState("");

  const allUsers = appStore.users.filter((u) => u.active);
  const departments = appStore.departments;

  const getDeptName = (deptId: string) =>
    departments.find((d) => d.id === deptId)?.name || deptId;
  const getDeptColor = (deptId: string) =>
    departments.find((d) => d.id === deptId)?.color || "#6B7280";

  const filtered = allUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  // Put admin users first
  const sorted = [...filtered].sort((a, b) => {
    if (a.role === "Admin" && b.role !== "Admin") return -1;
    if (b.role === "Admin" && a.role !== "Admin") return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-brand-primary flex items-center justify-center mx-auto">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl text-brand-main">WorkPlatform</h1>
            <p className="text-muted-foreground mt-1">
              Select a user to sign in
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-sm mx-auto">
          <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* User grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
          {sorted.map((user) => {
            const isAdmin = user.role === "Admin";
            return (
              <Card
                key={user.id}
                className="cursor-pointer hover:shadow-md hover:border-brand-primary/40 transition-all group"
                onClick={() => login(user.id)}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <Avatar className="h-10 w-10 shrink-0">
                    <AvatarFallback
                      className="text-sm text-white"
                      style={{
                        backgroundColor: isAdmin
                          ? "#092E50"
                          : getDeptColor(user.departments[0] || ""),
                      }}
                    >
                      {user.avatar}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm truncate">{user.name}</span>
                      {isAdmin && (
                        <Shield className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.role}
                    </p>
                    {!isAdmin && user.departments.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {user.departments.slice(0, 3).map((deptId) => (
                          <Badge
                            key={deptId}
                            variant="outline"
                            className="text-[10px] px-1.5 py-0"
                            style={{
                              borderColor: getDeptColor(deptId) + "50",
                              color: getDeptColor(deptId),
                            }}
                          >
                            {getDeptName(deptId)}
                          </Badge>
                        ))}
                        {user.departments.length > 3 && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                            +{user.departments.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                    {isAdmin && (
                      <p className="text-[10px] text-brand-primary mt-1">
                        Full platform access
                      </p>
                    )}
                  </div>

                  <LogIn className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </CardContent>
              </Card>
            );
          })}
        </div>

        {sorted.length === 0 && (
          <p className="text-center text-muted-foreground text-sm py-8">
            No matching users found
          </p>
        )}

        <p className="text-center text-xs text-muted-foreground">
          {allUsers.length} active users available
        </p>
      </div>
    </div>
  );
}
