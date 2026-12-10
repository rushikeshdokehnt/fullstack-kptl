import { usePermission } from "../../../hooks/usePermission";

/**
 * Conditionally renders children based on RBAC permission.
 */
export function PermissionGate({ permission, fallback = null, children }) {
  const allowed = usePermission(permission);
  return allowed ? children : fallback;
}
