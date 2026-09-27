import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import ProtectedRoute from "../components/protectedRouted/ProtectedRoute";
import { MUNICIPAL_ROLES, OPERATOR_MANAGER_ROLES, ROLES } from "../constants/roles";
import { useAuth } from "../hooks/useAuth";
import AreasPage from "../pages/areas/AreasPage";
import ChangePasswordPage from "../pages/auth/ChangePasswordPage";
import LoginPage from "../pages/auth/LoginPage";
import MyIncidentDetailPage from "../pages/citizenPortal/MyIncidentDetailPage";
import MyIncidentsPage from "../pages/citizenPortal/MyIncidentsPage";
import ProfilePage from "../pages/citizenPortal/ProfilePage";
import CitizenDetailPage from "../pages/citizens/CitizenDetailPage";
import CitizenFormPage from "../pages/citizens/CitizenFormPage";
import CitizensPage from "../pages/citizens/CitizensPage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import ErrorPage from "../pages/errors/ErrorPage";
import IncidentDetailPage from "../pages/incidents/IncidentDetailPage";
import IncidentFormPage from "../pages/incidents/IncidentFormPage";
import IncidentsPage from "../pages/incidents/IncidentsPage";
import OperatorFormPage from "../pages/operators/OperatorFormPage";
import OperatorsPage from "../pages/operators/OperatorsPage";

const HomeRedirect = () => {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={role === ROLES.CITIZEN ? "/my-incidents" : "/dashboard"} replace />;
};

const RouterPrincipal = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute allowedRoles={[ROLES.CITIZEN]} allowPasswordChange />}>
        <Route path="/change-password" element={<ChangePasswordPage />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={MUNICIPAL_ROLES} />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/citizens" element={<CitizensPage />} />
          <Route path="/citizens/new" element={<CitizenFormPage />} />
          <Route path="/citizens/:dni" element={<CitizenDetailPage />} />
          <Route path="/citizens/:dni/edit" element={<CitizenFormPage />} />
          <Route path="/citizens/:dni/incidents/new" element={<IncidentFormPage />} />
          <Route path="/areas" element={<AreasPage />} />
          <Route path="/incidents" element={<IncidentsPage />} />
          <Route path="/incidents/:id" element={<IncidentDetailPage />} />
          <Route path="/incidents/:id/edit" element={<IncidentFormPage />} />
          <Route element={<ProtectedRoute allowedRoles={OPERATOR_MANAGER_ROLES} />}>
            <Route path="/operators" element={<OperatorsPage />} />
            <Route path="/operators/new" element={<OperatorFormPage />} />
            <Route path="/operators/:legajo/edit" element={<OperatorFormPage />} />
          </Route>
        </Route>
      </Route>
      <Route element={<ProtectedRoute allowedRoles={[ROLES.CITIZEN]} />}>
        <Route element={<AppLayout />}>
          <Route path="/my-incidents" element={<MyIncidentsPage />} />
          <Route path="/my-incidents/:id" element={<MyIncidentDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>
      <Route path="/unauthorized" element={<ErrorPage code="403" title="Sin autorización" message="Tu cuenta no tiene permisos para acceder a esta sección." />} />
      <Route path="*" element={<ErrorPage code="404" title="Página no encontrada" message="La dirección solicitada no existe en MuniTrack." />} />
    </Routes>
  </BrowserRouter>
);

export default RouterPrincipal;
