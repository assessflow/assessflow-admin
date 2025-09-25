import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../stores/auth";
import { useEffect } from "react";
import { isJwtExpired } from "@/lib/jwt";
import type { Role } from "@/stores/auth";

export function ProtectedRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const location = useLocation();
  // TODO: wire real dirty tracking; keeping false to avoid blocking
  const hasUnsavedChanges = false;
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Assign empty string to trigger the native prompt (custom text is ignored)
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasUnsavedChanges]);
  if (!isAuthenticated || !token || isJwtExpired(token)) {
    if (token && isJwtExpired(token)) logout();
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}

export function RoleRoute({
  roles,
  children,
}: {
  roles: Role[];
  children?: React.ReactNode;
}) {
  const role = useAuthStore((s) => s.role);
  if (!role || !roles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children ?? <Outlet />}</>;
}
