import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { tokenStorage } from "../api/apiClient";
import { env } from "../config/env";

const AuthContext = createContext(null);

const USER_KEY = "kptl_user_name";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStorage.get());
  const [userName, setUserName] = useState(() => localStorage.getItem(USER_KEY) || "User");

  const login = useCallback(({ token: newToken, refreshToken, firstName }) => {
    tokenStorage.set(newToken);
    if (refreshToken) {
      tokenStorage.setRefresh(refreshToken);
    }
    setToken(newToken);
    if (firstName) {
      localStorage.setItem(USER_KEY, firstName);
      setUserName(firstName);
    }
  }, []);

  const logout = useCallback(() => {
    const refreshToken = tokenStorage.getRefresh();
    if (refreshToken) {
      fetch(`${env.API_BASE_URL}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
        keepalive: true,
      }).catch(() => {});
    }
    tokenStorage.clear();
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUserName("User");
  }, []);

  const value = useMemo(() => {
    const initials = userName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "U";

    return {
      isAuthenticated: Boolean(token),
      token,
      user: {
        name: userName,
        initials,
        permissions: [
          "PROJECT_MANAGE",
          "SECTION_MANAGE",
          "TOWER_MANAGE",
          "VENDOR_MANAGE",
          "GANG_MANAGE",
          "RULE_ENGINE",
          "READINESS",
          "AP_TO_AP_STRINGING",
          "ROLE_MANAGE",
        ],
      },
      login,
      logout,
      hasPermission: (permission) => {
        if (!permission) return true;
        return [
          "PROJECT_MANAGE",
          "SECTION_MANAGE",
          "TOWER_MANAGE",
          "VENDOR_MANAGE",
          "GANG_MANAGE",
          "RULE_ENGINE",
          "READINESS",
          "AP_TO_AP_STRINGING",
          "ROLE_MANAGE",
        ].includes(permission);
      },
    };
  }, [token, userName, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
