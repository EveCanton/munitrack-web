import { toast } from "react-toastify";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Form, Row } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import FeedbackAlert from "../../components/shared/FeedbackAlert";
import PageHeader from "../../components/shared/PageHeader";
import { LoadingState } from "../../components/shared/PageState";
import { useApiRequest } from "../../hooks/useApiRequest";
import { citizenService } from "../../services/citizenService";
import { validateCitizen } from "../../utils/validation";

const emptyValues = { name: "", lastName: "", dni: "", email: "", phone: "", address: "" };

const CitizenFormPage = () => {
  const { dni } = useParams();
  const isEditing = Boolean(dni);
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [isLoadingRecord, setIsLoadingRecord] = useState(isEditing);
  const { execute, isLoading, error, clearError } = useApiRequest();
  const navigate = useNavigate();

  const loadCitizen = useCallback(async () => {
    if (!isEditing) return;
    setIsLoadingRecord(true);
    try {
      const citizen = await execute((signal) => citizenService.getById(dni, { signal }));
      setValues({
        name: citizen.name || "",
        lastName: citizen.lastName || "",
        dni: String(citizen.dni || ""),
        email: citizen.email || "",
        phone: citizen.phone || "",
        address: citizen.address || "",
      });
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    } finally {
      setIsLoadingRecord(false);
    }
  }, [dni, execute, isEditing]);

  useEffect(() => { loadCitizen(); }, [loadCitizen]);

  const handleChange = ({ target }) => {
    const value = target.name === "dni" ? target.value.replace(/\D/g, "") : target.value;
    setValues((current) => ({ ...current, [target.name]: value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateCitizen(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = { ...values, dni: Number(values.dni) };
    try {
      await execute((signal) =>
        isEditing
          ? citizenService.update(dni, payload, { signal })
          : citizenService.create(payload, { signal })
      );
      toast.success(isEditing ? "El ciudadano fue actualizado correctamente." : "El ciudadano fue registrado correctamente.");
      navigate(`/citizens/${values.dni}`, { replace: true });
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  if (isLoadingRecord) return <LoadingState message="Cargando ciudadano…" />;

  const fields = [
    ["name", "Nombre", "text"], ["lastName", "Apellido", "text"],
    ["dni", "DNI", "text"], ["email", "Email", "email"],
    ["phone", "Teléfono", "tel"], ["address", "Dirección", "text"],
  ];

  return (
    <>
      <PageHeader title={isEditing ? "Editar ciudadano" : "Nuevo ciudadano"} />
      <FeedbackAlert error={error} onClose={clearError} />
      <Card className="content-card form-content-card">
        <Card.Body>
          <Form onSubmit={handleSubmit} noValidate>
            <Row>
              {fields.map(([name, label, type]) => (
                <Col md={6} key={name}>
                  <Form.Group className="mb-3" controlId={`citizen-${name}`}>
                    <Form.Label>{label}</Form.Label>
                    <Form.Control type={type} name={name} value={values[name]} onChange={handleChange} isInvalid={Boolean(errors[name])} disabled={isLoading || (isEditing && name === "dni")} />
                    <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
              ))}
            </Row>
            <div className="form-actions">
              <Button as={Link} to={isEditing ? `/citizens/${dni}` : "/citizens"} variant="outline-secondary">Cancelar</Button>
              <Button type="submit" disabled={isLoading}>{isLoading ? "Guardando…" : "Guardar"}</Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </>
  );
};

export default CitizenFormPage;
