import { createContext, useContext, useMemo } from "react";

const AuthContext = createContext(null);

const DEFAULT_USER = {
  name: "A. Mehta",
  role: "Project Lead",
  initials: "AM",
  // Future: populated from backend RBAC endpoint
  permissions: ["PROJECT_MANAGE", "SECTION_MANAGE", "TOWER_MANAGE"],
};

export function AuthProvider({ children }) {
  const value = useMemo(
    () => ({
      user: DEFAULT_USER,
      hasPermission: (permission) => {
        if (!permission) return true;
        return DEFAULT_USER.permissions.includes(permission);
      },
    }),
    []
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
