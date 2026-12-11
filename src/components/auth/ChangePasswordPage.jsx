import { API_URL, getApiHeaders, checkApiResponse } from "../../services/apiClient";
import { useState } from "react";
import { toast } from "react-toastify";
import { Button, Card, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import FeedbackAlert from "../../components/shared/FeedbackAlert";
import { useApiRequest } from "../../hooks/useApiRequest";
import { useAuth } from "../../services/authContext/useAuth";
import { isValidPassword } from "../../utils/validation";

const ChangePasswordPage = () => {
  const [values, setValues] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const { markPasswordChanged } = useAuth();
  const { execute, isLoading, error, clearError } = useApiRequest();
  const navigate = useNavigate();

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!values.currentPassword) nextErrors.currentPassword = "Ingresá la contraseña temporal.";
    if (!isValidPassword(values.newPassword)) nextErrors.newPassword = "Debe tener al menos 8 caracteres.";
    if (values.newPassword !== values.confirmPassword) nextErrors.confirmPassword = "Las contraseñas no coinciden.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    try {
      await execute((signal) => fetch(`${API_URL}/api/auth/citizens/change-password`, {
        method: "POST",
        headers: getApiHeaders(),
        body: JSON.stringify({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      markPasswordChanged();
      toast.success("Tu contraseña fue actualizada correctamente.");
      navigate("/my-incidents", { replace: true });
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  return (
    <main className="change-password-page">
      <Card className="change-password-card border-0 shadow-lg">
        <Card.Body>
          <h1 className="h3">Cambiar contraseña temporal</h1>
          <p className="text-secondary">Antes de continuar, elegí una contraseña personal.</p>
          <FeedbackAlert error={error} onClose={clearError} />
          <Form onSubmit={handleSubmit} noValidate>
            {[
              ["currentPassword", "Contraseña temporal"],
              ["newPassword", "Nueva contraseña"],
              ["confirmPassword", "Repetir nueva contraseña"],
            ].map(([name, label]) => (
              <Form.Group className="mb-3" controlId={name} key={name}>
                <Form.Label>{label}</Form.Label>
                <Form.Control
                  type="password"
                  name={name}
                  value={values[name]}
                  onChange={handlePasswordChange}
                  isInvalid={Boolean(errors[name])}
                  disabled={isLoading}
                />
                <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
              </Form.Group>
            ))}
            <Button className="btn-muni-action w-100" type="submit"
                    disabled={isLoading}>
                    {isLoading ? "Guardando…" : "Guardar contraseña"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </main>
  );
};

export default ChangePasswordPage;
