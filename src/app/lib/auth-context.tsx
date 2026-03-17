import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import type { AppUser } from "./appStore";
import { appStore } from "./appStore";

// ─── Types ─────────────────────────────────────────────

interface AuthContextValue {
  currentUser: AppUser | null;
  isAdmin: boolean;
  /** Department IDs the user has access to. Empty array for admin = all departments. */
  userDepartmentIds: string[];
  login: (userId: string) => boolean;
  logout: () => void;
}

const AUTH_KEY = "workplatform_auth_userId";

// ─── Context ───────────────────────────────────────────

const AuthContext = createContext<AuthContextValue>({
  currentUser: null,
  isAdmin: false,
  userDepartmentIds: [],
  login: () => false,
  logout: () => {},
});

// ─── Provider ──────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    try {
      const storedId = localStorage.getItem(AUTH_KEY);
      if (!storedId) return null;
      const user = appStore.users.find((u) => u.id === storedId);
      return user && user.active ? user : null;
    } catch {
      return null;
    }
  });

  // Keep user in sync if the users slice updates (e.g. name change)
  useEffect(() => {
    if (!currentUser) return;
    const unsub = appStore.subscribe("users", () => {
      const fresh = appStore.users.find((u) => u.id === currentUser.id);
      if (fresh && fresh.active) {
        setCurrentUser(fresh);
      } else {
        // user was deleted or deactivated
        setCurrentUser(null);
        localStorage.removeItem(AUTH_KEY);
      }
    });
    return unsub;
  }, [currentUser?.id]);

  const login = useCallback((userId: string): boolean => {
    const user = appStore.users.find((u) => u.id === userId);
    if (!user || !user.active) return false;
    setCurrentUser(user);
    localStorage.setItem(AUTH_KEY, userId);
    return true;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem(AUTH_KEY);
  }, []);

  const isAdmin = currentUser?.role === "Admin";
  // Admin gets empty array signaling "all departments"
  const userDepartmentIds = isAdmin ? [] : (currentUser?.departments ?? []);

  return (
    <AuthContext.Provider value={{ currentUser, isAdmin, userDepartmentIds, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────

export function useAuth() {
  return useContext(AuthContext);
}
