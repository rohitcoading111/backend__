
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import AuthPageSkeleton from "../components/skeleton/AuthPageSkeleton.jsx";
import { StatusSkeleton } from "../components/skeleton/PageSkeleton.jsx";

function PublicOnlyRoute() {
  const location = useLocation();
  const { user, isAuthenticated, isRestoring } = useSelector(
    (state) => state.auth
  );
  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  const isAuthFormRoute = ["/login", "/register"].includes(pathname);

  if (isRestoring && isAuthFormRoute) {
    return (
      <AuthPageSkeleton
        variant={pathname === "/register" ? "register" : "login"}
      />
    );
  }

  if (isRestoring) {
    return <StatusSkeleton label="Restoring your session" />;
  }

  if (isAuthenticated && user) {
    const roleDashboard = {
      STUDENT: "/dashboard",
      INSTRUCTOR: "/instructor-dashboard",
      ADMIN: "/adminDashboard",
    };

    return (
      <Navigate
        to={roleDashboard[user.role] || "/login"}
        replace
      />
    );
  }

  return <Outlet />;
}

export default PublicOnlyRoute;
