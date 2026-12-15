import { API_URL, getApiHeaders, checkApiResponse } from "../../services/apiClient";
import { toast } from "react-toastify";
import { useCallback, useEffect, useState } from "react";
import { Alert, Button, Card, Col, Form, Row } from "react-bootstrap";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import FeedbackAlert from "../../components/shared/FeedbackAlert";
import PageHeader from "../../components/shared/PageHeader";
import { ErrorState, LoadingState } from "../../components/shared/PageState";
import { INCIDENT_STATES, INCIDENT_TYPES } from "../../constants/incidents";
import { useApiRequest } from "../../hooks/useApiRequest";
import { asList, fullName } from "../../utils/data";
import { getLocalToday } from "../../utils/date";
import { validateIncident } from "../../utils/validation";

const emptyValues = { citizenDni: "", operatorNLegajo: "", areaId: "", type: "", state: "Started", date: "", description: "", address: "", normalizedAddress: "", province: "Santa Fe", municipality: "Granadero Baigorria", locality: "Granadero Baigorria", latitude: null, longitude: null, locationVerified: false };

const IncidentFormPage = () => {
  const today = getLocalToday();
  const { id, dni } = useParams();
  const location = useLocation();
  const isEditing = Boolean(id);
  const [values, setValues] = useState(() => ({ ...emptyValues, date: getLocalToday(), citizenDni: dni || "" }));
  const [options, setOptions] = useState({ citizens: [], operators: [], areas: [] });
  const [errors, setErrors] = useState({});
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [locationMessage, setLocationMessage] = useState("");
  const { execute, isLoading, error, clearError } = useApiRequest();
  const navigate = useNavigate();

  const loadInitialData = useCallback(async () => {
    setIsLoadingInitial(true);
    try {
      const response = await execute(async (signal) => {
        const [citizens, operators, areas, incident] = await Promise.all([
          fetch(`${API_URL}/api/citizens`, {
            method: "GET",
            headers: getApiHeaders(),
            signal,
          }).then(async (res) => {
            const data = res.status === 204 ? null : await (
              res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
            );
            return checkApiResponse(res, data === "" ? null : data);
          }), fetch(`${API_URL}/api/operators`, {
            method: "GET",
            headers: getApiHeaders(),
            signal,
          }).then(async (res) => {
            const data = res.status === 204 ? null : await (
              res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
            );
            return checkApiResponse(res, data === "" ? null : data);
          }), fetch(`${API_URL}/api/areas`, {
            method: "GET",
            headers: getApiHeaders(),
            signal,
          }).then(async (res) => {
            const data = res.status === 204 ? null : await (
              res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
            );
            return checkApiResponse(res, data === "" ? null : data);
          }),
          isEditing ? fetch(`${API_URL}/api/incidents/${encodeURIComponent(id)}`, {
            method: "GET",
            headers: getApiHeaders(),
            signal,
          }).then(async (res) => {
            const data = res.status === 204 ? null : await (
              res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
            );
            return checkApiResponse(res, data === "" ? null : data);
          }) : Promise.resolve(null),
        ]);
        return { citizens, operators, areas, incident };
      });
      setOptions({ citizens: asList(response.citizens).filter((item) => item.isActive !== false), operators: asList(response.operators).filter((item) => item.isActive !== false), areas: asList(response.areas).filter((item) => item.isActive !== false) });
      if (response.incident) {
        const incident = response.incident;
        setValues({
          citizenDni: String(incident.citizenDni || incident.citizen?.dni || ""), operatorNLegajo: String(incident.operatorNLegajo || incident.operator?.nLegajo || ""), areaId: String(incident.areaId || incident.area?.id || ""),
          type: incident.type || "", state: incident.state || "Started", date: String(incident.date || getLocalToday()).slice(0, 10), description: incident.description || "", address: incident.address || "", normalizedAddress: incident.normalizedAddress || "", province: incident.province || "Santa Fe", municipality: incident.municipality || "Granadero Baigorria", locality: incident.locality || "Granadero Baigorria", latitude: incident.latitude ?? null, longitude: incident.longitude ?? null, locationVerified: Boolean(incident.locationVerified),
        });
      }
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    } finally {
      setIsLoadingInitial(false);
    }
  }, [execute, id, isEditing]);

  useEffect(() => { loadInitialData(); }, [loadInitialData]);

  const handleChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value, ...(target.name === "address" ? { locationVerified: false, normalizedAddress: "", latitude: null, longitude: null } : {}) }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
    if (target.name === "address") setLocationMessage("");
  };

  const handleNormalizeAddress = async () => {
    if (!values.address.trim()) { setErrors((current) => ({ ...current, address: "Ingresá una dirección antes de validarla." })); return; }
    try {
      const location = await execute((signal) => fetch(`${API_URL}/api/geography/normalize-address?${new URLSearchParams({ address: values.address })}`, {
        method: "GET",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setValues((current) => ({ ...current, normalizedAddress: location.normalizedAddress || location.address || current.address, province: location.province || "Santa Fe", municipality: location.municipality || "Granadero Baigorria", locality: location.locality || "Granadero Baigorria", latitude: location.latitude ?? null, longitude: location.longitude ?? null, locationVerified: Boolean(location.locationVerified ?? true) }));
      setErrors((current) => ({ ...current, address: undefined }));
      setLocationMessage("Dirección verificada correctamente.");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
      setValues((current) => ({ ...current, locationVerified: false }));
      setLocationMessage("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateIncident(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const payload = { ...values, citizenDni: Number(values.citizenDni), operatorNLegajo: Number(values.operatorNLegajo), areaId: Number(values.areaId), date: new Date(`${values.date}T00:00:00`).toISOString() };
    try {
      const response = await execute((signal) => isEditing ? fetch(`${API_URL}/api/incidents/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: getApiHeaders(),
        body: JSON.stringify(payload),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }) : fetch(`${API_URL}/api/incidents`, {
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
      toast.success(isEditing ? "La incidencia fue actualizada correctamente." : "La incidencia fue creada correctamente.");
      navigate(`/incidents/${response?.id || id || ""}`.replace(/\/$/, ""), { replace: true, state: location.state });
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  if (isLoadingInitial) return <LoadingState message="Cargando formulario…" />;
  if (error && options.citizens.length === 0) return <ErrorState error={error} onRetry={loadInitialData} />;

  return (
    <div className="container py-4">
      <div className="form-content-card">
      <PageHeader title={isEditing ? `Editar incidencia #${id}` : "Nueva incidencia"} />
      <FeedbackAlert error={error} onClose={clearError} />
      <Card className="content-card form-content-card">
        <Card.Body>
          <Form onSubmit={handleSubmit} noValidate>
            <Row>

              <Col md={6}>
                <Form.Group className="mb-3"
                            controlId="incident-citizen">
                  <Form.Label>Ciudadano</Form.Label>
                  <Form.Select name="citizenDni"
                                value={values.citizenDni}
                                onChange={handleChange}
                                isInvalid={Boolean(errors.citizenDni)}
                                disabled={isLoading || Boolean(dni)}>
                                  <option value="">Seleccionar ciudadano</option>
                                  {options.citizens.map((citizen) => <option key={citizen.dni}
                                                                            value={citizen.dni}>{fullName(citizen)} — {citizen.dni}
                                                                      </option>)}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.citizenDni}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3"
                            controlId="incident-operator">
                  <Form.Label>Operador a cargo</Form.Label>
                  <Form.Select name="operatorNLegajo"
                                value={values.operatorNLegajo}
                                onChange={handleChange}
                                isInvalid={Boolean(errors.operatorNLegajo)}
                                disabled={isLoading}>
                                  <option value="">Seleccionar operador</option>
                                  {options.operators.map((operator) =>
                                  <option key={operator.nLegajo}
                                          value={operator.nLegajo}>{fullName(operator)} — {operator.nLegajo}
                                  </option>)}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.operatorNLegajo}</Form.Control.Feedback>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3" controlId="incident-area">
                  <Form.Label>Área</Form.Label>
                  <Form.Select name="areaId"
                              value={values.areaId}
                              onChange={handleChange}
                              isInvalid={Boolean(errors.areaId)}
                              disabled={isLoading}>
                                <option value="">Seleccionar área</option>
                                {options.areas.map((area) => <option key={area.id}
                                                                      value={area.id}>{area.name}
                                                              </option>)}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.areaId}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              
              <Col md={3}>
                <Form.Group className="mb-3" controlId="incident-type">
                  <Form.Label>Tipo</Form.Label>
                  <Form.Select name="type"
                              value={values.type}
                              onChange={handleChange}
                              isInvalid={Boolean(errors.type)}
                              disabled={isLoading}>
                                <option value="">Seleccionar</option>
                                {INCIDENT_TYPES.map((type) => <option key={type.value}
                                                                      value={type.value}>{type.label}</option>)}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.type}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              
              <Col md={3}>
                <Form.Group className="mb-3" controlId="incident-state">
                  <Form.Label>Estado</Form.Label>
                  <Form.Select name="state"
                                value={values.state}
                                onChange={handleChange}
                                disabled={isLoading}>
                                {INCIDENT_STATES.map((state) => <option key={state.value}
                                                                        value={state.value}>{state.label}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={4}>
                <Form.Group className="mb-3" controlId="incident-date">
                  <Form.Label>Fecha</Form.Label>
                  <Form.Control type="date"
                                name="date"
                                max={today}
                                value={values.date}
                                onChange={handleChange}
                                isInvalid={Boolean(errors.date)}
                                disabled={isLoading} />
                  <Form.Control.Feedback type="invalid">{errors.date}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              
              <Col md={8}>
                <Form.Group className="mb-3" controlId="incident-address">
                  <Form.Label>Dirección</Form.Label>
                  <div className="d-flex gap-2">
                    <Form.Control name="address"
                                  value={values.address}
                                  onChange={handleChange}
                                  isInvalid={Boolean(errors.address)}
                                  disabled={isLoading} />
                      <Button type="button"
                              variant="outline-primary"
                              onClick={handleNormalizeAddress}
                              disabled={isLoading}>
                                Validar
                      </Button>
                    </div>
                    {errors.address && <div className="invalid-feedback d-block">{errors.address}</div>}
                </Form.Group>
              </Col>
              
              <Col xs={12}>{locationMessage &&
                <Alert variant={values.locationVerified ? "success" : "warning"}>{locationMessage}</Alert>}
              </Col>
              
              <Col xs={12}>
                <Form.Group className="mb-3"
                            controlId="incident-description">
                  <Form.Label>Descripción</Form.Label>
                  <Form.Control className="incident-description-input"
                                as="textarea"
                                rows={5}
                                name="description"
                                value={values.description}
                                onChange={handleChange}
                                isInvalid={Boolean(errors.description)}
                                disabled={isLoading}
                                maxLength={1000} />
                                <div className="d-flex justify-content-between">
                                  <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
                                  <small className="text-secondary ms-auto">{values.description.length}/1000</small>
                                  </div>
                </Form.Group>
              </Col>
            </Row>
            <div className="form-actions">
              <Button as={Link}
                      to={isEditing ? `/incidents/${id}` : dni ? `/citizens/${dni}` : "/incidents"}
                      state={isEditing ? location.state : undefined}
                      variant="outline-secondary">
                        Cancelar
              </Button>
              <Button type="submit"
                      disabled={isLoading}>{isLoading ? "Guardando…" : "Guardar incidencia"}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
      </div>
    </div>
  );
};

export default IncidentFormPage;
