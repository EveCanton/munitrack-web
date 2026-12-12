import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROLES } from "../../constants/roles";
import { useAuth } from "../../services/authContext/useAuth";

const ProtectedRoute = ({ allowedRoles, allowPasswordChange = false }) => {
  const { isAuthenticated, role, session } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (
    role === ROLES.CITIZEN &&
    session?.mustChangePassword &&
    !allowPasswordChange
  ) {
    return <Navigate to="/change-password" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
  //Si supera todas las comprobaciones, muestra la ruta correspondiente mediante Outlet
};

export default ProtectedRoute;
