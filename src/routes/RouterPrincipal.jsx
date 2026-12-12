import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./protected/ProtectedRoute";
import AreaDetails from "../components/areas/areaDetails/AreaDetails";
import CitizenDetails from "../components/citizens/citizenDetails/CitizenDetails";
import CitizenSearch from "../components/citizens/citizenSearch/CitizenSearch";
import CreateCitizen from "../components/citizens/createCitizen/CreateCitizen";
import CreateOperator from "../components/operators/createOperator/CreateOperator";
import ForgotPassword from "../components/auth/forgotPassword/ForgotPassword";
import IncidenceDetails from "../components/incidents/incidenceDetails/IncidenceDetails";
import Login from "../components/auth/login/Login";
import TopBar from "../components/shared/topBar/TopBar";
import UserNotFound from "../components/auth/usernotfound/UserNotFound";
import { MUNICIPAL_ROLES, OPERATOR_MANAGER_ROLES, ROLES } from "../constants/roles";
import { useAuth } from "../services/authContext/useAuth";
import ChangePasswordPage from "../components/auth/ChangePasswordPage";
import MyIncidentDetailPage from "../components/citizenPortal/MyIncidentDetailPage";
import MyIncidentsPage from "../components/citizenPortal/MyIncidentsPage";
import ProfilePage from "../components/citizenPortal/ProfilePage";
import CitizenFormPage from "../components/citizens/CitizenFormPage";
import CitizensPage from "../components/citizens/CitizensPage";
import ErrorPage from "../components/errors/ErrorPage";
import IncidentDetailPage from "../components/incidents/IncidentDetailPage";
import IncidentFormPage from "../components/incidents/IncidentFormPage";
import IncidentsPage from "../components/incidents/IncidentsPage";
import OperatorFormPage from "../components/operators/OperatorFormPage";
import OperatorsPage from "../components/operators/OperatorsPage";

const HomeRedirect = () => {
  const { isAuthenticated, role } = useAuth();
  //llama a useAuth que es un hook, y usa destructuring para acceder a los datos
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={role === ROLES.CITIZEN ? "/my-incidents" : "/dashboard"} replace />;
  //si es ciudadadno te manda a my-incidents, sino a /dashboard. Si no está autenticado te manda a login
};

const RouterPrincipal = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/user-not-found" element={<UserNotFound />} />
      <Route element={<ProtectedRoute allowedRoles={[ROLES.CITIZEN]} allowPasswordChange />}>
        <Route path="/change-password" element={<ChangePasswordPage />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={MUNICIPAL_ROLES} />}>
        <Route element={<TopBar />}>
          <Route path="/dashboard" element={<CitizenSearch />} />
          <Route path="/citizens" element={<CitizensPage />} />
          <Route path="/citizens/new" element={<CreateCitizen />} />
          <Route path="/citizens/:dni" element={<CitizenDetails />} />
          <Route path="/citizens/:dni/edit" element={<CitizenFormPage />} />
          <Route path="/citizens/:dni/incidents/new" element={<IncidenceDetails />} />
          <Route path="/areas" element={<AreaDetails />} />
          <Route path="/incidents" element={<IncidentsPage />} />
          <Route path="/incidents/:id" element={<IncidentDetailPage />} />
          <Route path="/incidents/:id/edit" element={<IncidentFormPage />} />
          <Route element={<ProtectedRoute allowedRoles={OPERATOR_MANAGER_ROLES} />}>
            <Route path="/operators" element={<OperatorsPage />} />
            <Route path="/operators/new" element={<CreateOperator />} />
            <Route path="/operators/:legajo/edit" element={<OperatorFormPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="/CitizenSearch" element={<Navigate to="/dashboard" replace />} />
      <Route path="/AreaDetails" element={<Navigate to="/areas" replace />} />
      <Route path="/ForgotPassword" element={<Navigate to="/forgot-password" replace />} />
      <Route path="/UserNotFound" element={<Navigate to="/user-not-found" replace />} />
      <Route element={<ProtectedRoute allowedRoles={[ROLES.CITIZEN]} />}>
        <Route element={<TopBar />}>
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
//replace: reemplaza la entrada actual del historial de navegación en lugar de agregar una nueva.
// Así, al presionar «Atrás», no vuelve a la ruta anterior que provocó la redirección.
//allowedRoles: propiedad que indica qué roles pueden acceder a una ruta.