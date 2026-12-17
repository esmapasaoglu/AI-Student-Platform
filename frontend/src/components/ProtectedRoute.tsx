import { Navigate, Outlet } from "react-router-dom";
import { getRole, homeFor, type Role } from "../lib/auth";

// Giriş yapmamış kullanıcıyı login'e, yetkisi olmayan rolü kendi ana sayfasına yönlendirir
export default function ProtectedRoute({ roles }: { roles?: Role[] }) {
  if (!localStorage.getItem("token")) return <Navigate to="/login" replace />;
  const role = getRole();
  if (roles && !roles.includes(role)) return <Navigate to={homeFor(role)} replace />;
  return <Outlet />;
}
