import { useRef, useState } from "react";
import { Button, Form, FormGroup, ToggleButton, ToggleButtonGroup } from "react-bootstrap";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import FeedbackAlert from "../../shared/FeedbackAlert";
import { ROLES } from "../../../constants/roles";
import { API_URL } from "../../../services/apiClient";
import { useAuth } from "../../../services/authContext/useAuth";
import { isValidDni, isValidLegajo } from "../../../utils/validation";
import "./Login.css";

const Login = () => {
  const [mode, setMode] = useState("operator");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const identifierRef = useRef(null);
  const { isAuthenticated, role, startSession } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const clearError = () => setError(null);
  const loginError = error?.status === 401 || (error?.status === 400 && error?.details?.errors)
    ? { message: mode === "operator" ? "El legajo o la contraseña son incorrectos." : "El DNI o la contraseña son incorrectos." }
    : error;
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) return <Navigate to={role === ROLES.CITIZEN ? "/my-incidents" : "/dashboard"} replace />;

  const handleModeChange = (nextMode) => {
    if (!nextMode) return;
    setMode(nextMode); setIdentifier(""); setPassword(""); setErrors({}); clearError();
  };

  const handleIdentifierChange = (event) => {
    const value = event.target.value.replace(/\D/g, "");
    setIdentifier(mode === "citizen" ? value.slice(0, 8) : value);
    setErrors((current) => ({ ...current, identifier: undefined }));
  };

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);
    setErrors((current) => ({ ...current, password: undefined }));
  };

  const handleRememberChange = (event) => {
    setRemember(event.target.checked);
  };

  const handleSubmit = async (event) => {
    event.preventDefault(); //previene que se dispare un evento automático
    clearError(); //borra el error antes de validar
    const nextErrors = {};
    if (mode === "operator" && !isValidLegajo(identifier)) nextErrors.identifier = "Ingresá un número de legajo válido.";
    if (mode === "citizen" && !isValidDni(identifier)) nextErrors.identifier = "El DNI debe tener 7 u 8 dígitos.";
    if (!password) nextErrors.password = "Ingresá tu contraseña.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { identifierRef.current?.focus(); return; }

    try {
      const credentials = mode === "operator" ? { nLegajo: Number(identifier), password } : { dni: Number(identifier), password };
      const path = mode === "operator" ? "/api/auth/operators/login" : "/api/auth/citizens/login";
      setIsLoading(true);
      const response = await fetch(`${API_URL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(credentials),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError({
          status: response.status,
          details: data,
          message: data?.message || data?.title || "No se pudo iniciar sesión.",
        });
        return;
      }
      const session = startSession(data, remember);
      if (session.mustChangePassword) { navigate("/change-password", { replace: true }); return; }
      navigate(location.state?.from?.pathname || (session.user.role === ROLES.CITIZEN ? "/my-incidents" : "/dashboard"), { replace: true });
    } catch (requestError) {
      setError({ message: requestError instanceof TypeError
        ? "No se pudo conectar con la API. Verificá que el servidor esté disponible."
        : requestError.message || "No se pudo iniciar sesión." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login template d-flex justify-content-center align-items-center vh-100" id="login-page">
      <div className="form_container p-5 rounded bg-white shadow-lg">
        <div className="login-brand">
          <img src="/munitrack-icon.svg" alt="" aria-hidden="true" />
          <h3 className="mb-0">MuniTrack</h3>
        </div>
        <p className="text-center text-secondary">Gestión municipal de incidencias</p>

        <ToggleButtonGroup type="radio"
                           name="login-mode"
                           value={mode}
                           onChange={handleModeChange}
                           className="d-flex mb-3">
          <ToggleButton id="operator-mode" value="operator" variant="outline-primary">Personal municipal</ToggleButton>
          <ToggleButton id="citizen-mode" value="citizen" variant="outline-primary">Ciudadano</ToggleButton>
        </ToggleButtonGroup>

        <FeedbackAlert error={loginError} onClose={clearError} />

          {/* noValidate:  no hacer validaciones automáticas */}
        <Form onSubmit={handleSubmit} noValidate> 

          <FormGroup className="mb-3">
            <Form.Label>{mode === "operator" ? "N° de Legajo" : "DNI"}</Form.Label>
            <Form.Control type="text" 
                          inputMode="numeric"
                          autoComplete="username"               
                          maxLength={mode === "citizen" ? 8 : undefined}
                          value={identifier}
                          onChange={handleIdentifierChange}
                          ref={identifierRef}
                          isInvalid={Boolean(errors.identifier)}
                          disabled={isLoading} />
            <Form.Control.Feedback type="invalid">{errors.identifier}</Form.Control.Feedback>
          </FormGroup>

          <FormGroup className="mb-3">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control type="password"
                          autoComplete="current-password"
                          value={password}
                          onChange={handlePasswordChange}
                          isInvalid={Boolean(errors.password)}
                          disabled={isLoading} />
            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
          </FormGroup>

          <Form.Check className="mb-3"
                      id="rememberSession"
                      label="Recordarme"
                      checked={remember}
                      onChange={handleRememberChange}
                      disabled={isLoading} />
          
          <div className="d-grid">
            <Button className="btn-muni-action"
                    type="submit"
                    disabled={isLoading}>{isLoading ? "Ingresando…" : "Ingresar"}</Button>
          </div>
          <p className="text-end mt-3 mb-0">
            <button className="ms-2"
                    id="link-style"
                    type="button"
                    onClick={() => navigate("/forgot-password")}>Olvidé mi contraseña</button>
          </p>
        </Form>
      </div>
    </div>
  );
};

export default Login;
