import { Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { ROLES } from "../../constants/roles";
import { useAuth } from "../../services/authContext/useAuth";

const ErrorPage = ({ code, title, message }) => {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();
  const destination = !isAuthenticated
    ? "/login"
    : role === ROLES.CITIZEN
      ? "/my-incidents"
      : "/dashboard";

  return (
    <main className="error-page">
      <span>{code}</span>
      <h1>{title}</h1>
      <p>{message}</p>
      <Button onClick={() => navigate(destination, { replace: true })}>
        Volver al inicio
      </Button>
    </main>
  );
};

export default ErrorPage;
