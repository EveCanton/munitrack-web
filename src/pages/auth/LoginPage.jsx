import { useState } from "react";
import { Button, Card, Form, ToggleButton, ToggleButtonGroup } from "react-bootstrap";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import FeedbackAlert from "../../components/shared/FeedbackAlert";
import { ROLES } from "../../constants/roles";
import { useApiRequest } from "../../hooks/useApiRequest";
import { useAuth } from "../../hooks/useAuth";
import { isValidDni, isValidLegajo, isValidPassword } from "../../utils/validation";
import "./LoginPage.css";

const LoginPage = () => {
  const [mode, setMode] = useState("operator");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const { isAuthenticated, role, loginOperator, loginCitizen } = useAuth();
  const { execute, isLoading, error, clearError } = useApiRequest();
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to={role === ROLES.CITIZEN ? "/my-incidents" : "/dashboard"} replace />;
  }

  const handleModeChange = (nextMode) => {
    if (!nextMode) return;
    setMode(nextMode);
    setIdentifier("");
    setPassword("");
    setErrors({});
    clearError();
  };

  const validate = () => {
    const nextErrors = {};
    if (mode === "operator" && !isValidLegajo(identifier)) {
      nextErrors.identifier = "Ingresá un número de legajo válido.";
    }
    if (mode === "citizen" && !isValidDni(identifier)) {
      nextErrors.identifier = "El DNI debe tener 7 u 8 dígitos.";
    }
    if (!isValidPassword(password)) {
      nextErrors.password = "La contraseña debe tener al menos 8 caracteres.";
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    try {
      const credentials =
        mode === "operator"
          ? { nLegajo: Number(identifier), password }
          : { dni: Number(identifier), password };
      const nextSession = await execute((signal) =>
        mode === "operator"
          ? loginOperator(credentials, remember, { signal })
          : loginCitizen(credentials, remember, { signal })
      );

      if (nextSession.mustChangePassword) {
        navigate("/change-password", { replace: true });
        return;
      }

      const requestedPath = location.state?.from?.pathname;
      navigate(
        requestedPath ||
          (nextSession.user.role === ROLES.CITIZEN ? "/my-incidents" : "/dashboard"),
        { replace: true }
      );
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  return (
    <main className="login-page">
      <Card className="login-card border-0 shadow-lg">
        <Card.Body>
          <div className="login-heading">
            <span className="login-mark">M</span>
            <div>
              <h1>MuniTrack</h1>
              <p>Gestión municipal de incidencias</p>
            </div>
          </div>

          <ToggleButtonGroup
            type="radio"
            name="login-mode"
            value={mode}
            onChange={handleModeChange}
            className="login-mode"
          >
            <ToggleButton id="operator-mode" value="operator" variant="outline-primary">
              Personal municipal
            </ToggleButton>
            <ToggleButton id="citizen-mode" value="citizen" variant="outline-primary">
              Ciudadano
            </ToggleButton>
          </ToggleButtonGroup>

          <FeedbackAlert error={error} onClose={clearError} />

          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-3" controlId="loginIdentifier">
              <Form.Label>{mode === "operator" ? "Número de legajo" : "DNI"}</Form.Label>
              <Form.Control
                inputMode="numeric"
                autoComplete="username"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value.replace(/\D/g, ""))}
                isInvalid={Boolean(errors.identifier)}
                disabled={isLoading}
              />
              <Form.Control.Feedback type="invalid">{errors.identifier}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="loginPassword">
              <Form.Label>Contraseña</Form.Label>
              <Form.Control
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                isInvalid={Boolean(errors.password)}
                disabled={isLoading}
              />
              <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
            </Form.Group>

            <Form.Check
              className="mb-4"
              type="checkbox"
              id="rememberSession"
              label="Recordarme en este dispositivo"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              disabled={isLoading}
            />

            <Button type="submit" className="w-100" disabled={isLoading}>
              {isLoading ? "Ingresando…" : "Ingresar"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </main>
  );
};

export default LoginPage;
