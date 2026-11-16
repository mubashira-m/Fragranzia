
import { Navigate, Outlet } from "react-router-dom";

const UserprotectedRoute = () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || !role || role.toLowerCase() !== "user") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default UserprotectedRoute;
