import { Navigate, Outlet } from "react-router-dom";

// Giriş yapmamış kullanıcıyı login sayfasına yönlendirir
export default function ProtectedRoute() {
  return localStorage.getItem("token") ? <Outlet /> : <Navigate to="/login" replace />;
}
