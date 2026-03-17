import { useState } from "react";
import { Search, Plus, MoreHorizontal, Loader2, Pencil, Trash2, UserCheck, UserX } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useAppStore } from "../hooks/useAppStore";
import { UserDialog } from "./user-dialog";
import { ConfirmDialog } from "./confirm-dialog";
import type { AppUser } from "../lib/appStore";
import { useAuth } from "../lib/auth-context";
import { toast } from "sonner";
import { useNavigate } from "react-router";

export function UsersPage() {
  const { users, departments, actions } = useAppStore("users", "departments");
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());

  // Dialog state
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [userDialogMode, setUserDialogMode] = useState<"create" | "edit">("create");
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<AppUser | null>(null);

  // Admin-only guard (after all hooks)
  if (!isAdmin) {
    return (
      <div className="p-6 flex flex-col items-center justify-center h-full gap-4">
        <p className="text-muted-foreground">You don't have access to this page.</p>
        <Button onClick={() => navigate("/")}>Back to Dashboard</Button>
      </div>
    );
  }

  const getDeptColor = (deptId: string) => {
    const dept = departments.find((d) => d.id === deptId);
    return dept?.color || "#6B7280";
  };

  const getDeptName = (deptId: string) => {
    const dept = departments.find((d) => d.id === deptId);
    return dept?.name || deptId;
  };

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase()) ||
      u.departments.some((d) => getDeptName(d).toLowerCase().includes(search.toLowerCase()))
  );

  const openCreate = () => {
    setUserDialogMode("create");
    setEditingUser(null);
    setUserDialogOpen(true);
  };

  const openEdit = (user: AppUser) => {
    setUserDialogMode("edit");
    setEditingUser(user);
    setUserDialogOpen(true);
  };

  const openDelete = (user: AppUser) => {
    setDeletingUser(user);
    setDeleteDialogOpen(true);
  };

  const handleSaveUser = async (data: Omit<AppUser, "id">) => {
    if (userDialogMode === "create") {
      const result = await actions.createUser(data);
      if (result.success) {
        toast.success(`User "${result.data.name}" created`);
      } else {
        toast.error(result.error.message);
      }
    } else if (editingUser) {
      const result = await actions.updateUser(editingUser.id, data);
      if (result.success) {
        toast.success(`User "${result.data.name}" updated`);
      } else {
        toast.error(result.error.message);
      }
    }
  };

  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    const result = await actions.deleteUser(deletingUser.id);
    if (result.success) {
      toast.success("User removed");
    } else {
      toast.error(result.error.message);
    }
  };

  const handleToggleActive = async (user: AppUser) => {
    setLoadingIds((prev) => new Set(prev).add(user.id));
    const result = await actions.updateUser(user.id, { active: !user.active });
    setLoadingIds((prev) => {
      const next = new Set(prev);
      next.delete(user.id);
      return next;
    });
    if (result.success) {
      toast.success(
        result.data.active ? `${user.name} activated` : `${user.name} deactivated`
      );
    } else {
      toast.error(result.error.message);
    }
  };

  const activeCount = users.filter((u) => u.active).length;

  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl mb-2">Users</h1>
          <p className="text-muted-foreground">
            Manage user assignments across departments &middot;{" "}
            <span className="text-foreground">{activeCount}</span> active of{" "}
            {users.length} total
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" /> Add User
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search users, roles, or departments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-muted-foreground font-medium">
                    User
                  </th>
                  <th className="text-left p-4 text-muted-foreground font-medium hidden md:table-cell">
                    Role
                  </th>
                  <th className="text-left p-4 text-muted-foreground font-medium">
                    Departments
                  </th>
                  <th className="text-center p-4 text-muted-foreground font-medium hidden sm:table-cell">
                    Status
                  </th>
                  <th className="text-right p-4 text-muted-foreground font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr
                    key={user.id}
                    className={`border-b border-border hover:bg-muted/50 transition-colors ${
                      !user.active ? "opacity-60" : ""
                    }`}
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs bg-brand-primary-light text-brand-primary">
                            {user.avatar}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <span>{user.name}</span>
                          <p className="text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 hidden md:table-cell text-muted-foreground">
                      {user.role}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-1 flex-wrap">
                        {user.departments.map((d) => (
                          <Badge
                            key={d}
                            variant="outline"
                            className="text-xs"
                            style={{
                              borderColor: getDeptColor(d),
                              color: getDeptColor(d),
                              backgroundColor: getDeptColor(d) + "10",
                            }}
                          >
                            {getDeptName(d)}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-center hidden sm:table-cell">
                      {user.active ? (
                        <Badge className="text-xs bg-green-50 text-green-700 border-0">
                          Active
                        </Badge>
                      ) : (
                        <Badge className="text-xs bg-gray-100 text-gray-500 border-0">
                          Inactive
                        </Badge>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            disabled={loadingIds.has(user.id)}
                          >
                            {loadingIds.has(user.id) ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <MoreHorizontal className="w-4 h-4" />
                            )}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(user)}>
                            <Pencil className="w-3.5 h-3.5 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleToggleActive(user)}
                          >
                            {user.active ? (
                              <>
                                <UserX className="w-3.5 h-3.5 mr-2" />{" "}
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5 mr-2" />{" "}
                                Activate
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:bg-destructive/10"
                            onClick={() => openDelete(user)}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No users found
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── CRUD Dialogs ──────────────────────────────────── */}
      <UserDialog
        open={userDialogOpen}
        onOpenChange={setUserDialogOpen}
        mode={userDialogMode}
        user={editingUser}
        departments={departments}
        onSave={handleSaveUser}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Remove User"
        description={`Are you sure you want to remove "${deletingUser?.name}"? This will revoke their access to all departments.`}
        confirmLabel="Remove User"
        variant="destructive"
        onConfirm={handleDeleteUser}
      />
    </div>
  );
}