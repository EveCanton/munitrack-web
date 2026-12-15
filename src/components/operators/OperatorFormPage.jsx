import { API_URL, getApiHeaders, checkApiResponse } from "../../services/apiClient";
import { toast } from "react-toastify";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Form, Row } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import FeedbackAlert from "../../components/shared/FeedbackAlert";
import PageHeader from "../../components/shared/PageHeader";
import { ErrorState, LoadingState } from "../../components/shared/PageState";
import { ROLES, ROLE_LABELS } from "../../constants/roles";
import { useApiRequest } from "../../hooks/useApiRequest";
import { validateOperator } from "../../utils/validation";

const emptyValues = { name: "", lastName: "", dni: "", nLegajo: "", email: "", phone: "", password: "", role: "" };

const OperatorFormPage = () => {
  const { legajo } = useParams();
  const isEditing = Boolean(legajo);
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [protectedAccount, setProtectedAccount] = useState(false);
  const [isLoadingRecord, setIsLoadingRecord] = useState(isEditing);
  const { execute, isLoading, error, clearError } = useApiRequest();
  const navigate = useNavigate();

  const loadOperator = useCallback(async () => {
    if (!isEditing) return;
    setIsLoadingRecord(true);
    try {
      const operator = await execute((signal) => fetch(`${API_URL}/api/operators/${encodeURIComponent(legajo)}`, {
        method: "GET",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      if (operator.role === ROLES.SYS_ADMIN) {
        setProtectedAccount(true);
        return;
      }
      setValues({
        id: operator.nLegajo,
        name: operator.name || "", lastName: operator.lastName || "",
        dni: String(operator.dni || ""), nLegajo: String(operator.nLegajo || ""),
        email: operator.email || "", phone: operator.phone || "", password: "", role: operator.role || "",
      });
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    } finally {
      setIsLoadingRecord(false);
    }
  }, [execute, isEditing, legajo]);

  useEffect(() => { loadOperator(); }, [loadOperator]);

  const handleChange = ({ target }) => {
    const numericFields = ["dni", "nLegajo"];
    const value = numericFields.includes(target.name) ? target.value.replace(/\D/g, "") : target.value;
    setValues((current) => ({ ...current, [target.name]: value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateOperator(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const payload = {
      name: values.name.trim(), lastName: values.lastName.trim(),
      dni: Number(values.dni), nLegajo: Number(values.nLegajo),
      email: values.email.trim(), phone: values.phone.trim(), role: values.role,
      ...(values.password ? { password: values.password } : {}),
    };
    try {
      await execute((signal) => isEditing ? fetch(`${API_URL}/api/operators/${encodeURIComponent(legajo)}`, {
        method: "PUT",
        headers: getApiHeaders(),
        body: JSON.stringify(payload),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }) : fetch(`${API_URL}/api/operators`, {
        method: "POST",
        headers: getApiHeaders(),
        body: JSON.stringify(payload),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      toast.success(isEditing ? "El operador fue actualizado correctamente." : "El operador fue registrado correctamente.");
      navigate("/operators", { replace: true });
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  if (isLoadingRecord) return <LoadingState message="Cargando operador…" />;
  if (protectedAccount) return <ErrorState error={{ message: "La cuenta SysAdmin está protegida y no puede editarse desde la interfaz." }} />;
  if (error && isEditing && !values.id) return <ErrorState error={error} onRetry={loadOperator} />;

  return (
    <div className="container py-4">
      <div className="form-content-card">
        <PageHeader title={isEditing ? "Editar operador" : "Nuevo operador"}
                    description="Solo se pueden administrar operadores Elite y Basic." />
        <FeedbackAlert error={error} onClose={clearError} />
      <Card className="content-card form-content-card">
        <Card.Body>
          <Form onSubmit={handleSubmit}
                noValidate>
            <Row>
              {[["name", "Nombre", "text"], ["lastName", "Apellido", "text"], ["dni", "DNI", "text"], ["nLegajo", "Número de legajo", "text"], ["email", "Email", "email"], ["phone", "Teléfono", "tel"]].map(([name, label, type]) => (
                <Col md={6} key={name}>
                  <Form.Group className="mb-3"
                              controlId={`operator-${name}`}>
                    <Form.Label>{label}</Form.Label>
                    <Form.Control name={name}
                                  type={type}
                                  value={values[name]}
                                  onChange={handleChange}
                                  isInvalid={Boolean(errors[name])}
                                  disabled={isLoading || (isEditing && name === "nLegajo")} />
                    <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
              ))}
              <Col md={6}>
                <Form.Group className="mb-3" controlId="operator-role">
                  <Form.Label>Rol</Form.Label>
                  <Form.Select name="role"
                                value={values.role}
                                onChange={handleChange}
                                isInvalid={Boolean(errors.role)}
                                disabled={isLoading}>
                                  <option value="">Seleccionar rol</option>
                                  <option value={ROLES.OPERATOR_ELITE}>{ROLE_LABELS[ROLES.OPERATOR_ELITE]}</option>
                                  <option value={ROLES.OPERATOR_BASIC}>{ROLE_LABELS[ROLES.OPERATOR_BASIC]}</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.role}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="operator-password">
                  <Form.Label>{isEditing ? "Nueva contraseña (opcional)" : "Contraseña"}</Form.Label>
                  <Form.Control name="password"
                                type="password"
                                value={values.password}
                                onChange={handleChange}
                                isInvalid={Boolean(errors.password)}
                                disabled={isLoading} />
                  <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <div className="form-actions">
              <Button as={Link}
                      to="/operators"
                      variant="outline-secondary">
                        Cancelar
              </Button>
              <Button type="submit"
                      disabled={isLoading}>{isLoading ? "Guardando…" : "Guardar"}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
      </div>
    </div>
  );
};

export default OperatorFormPage;
