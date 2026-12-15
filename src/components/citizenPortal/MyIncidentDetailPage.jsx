import { API_URL, getApiHeaders, checkApiResponse } from "../../services/apiClient";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Row } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/shared/PageHeader";
import { ErrorState, LoadingState } from "../../components/shared/PageState";
import StatusBadge from "../../components/shared/StatusBadge";
import { getIncidentTypeLabel } from "../../constants/incidents";
import { useApiRequest } from "../../hooks/useApiRequest";
import { formatDate, fullName } from "../../utils/data";

const MyIncidentDetailPage = () => {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const { execute, isLoading, error } = useApiRequest();
  const loadIncident = useCallback(async () => {
    try { setIncident(await execute((signal) => fetch(`${API_URL}/api/citizens/me/incidents/${encodeURIComponent(id)}`, {
      method: "GET",
      headers: getApiHeaders(),
      signal,
    }).then(async (res) => {
      const data = res.status === 204 ? null : await (
        res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
      );
      return checkApiResponse(res, data === "" ? null : data);
    }))); }
    catch (requestError) { if (requestError.name === "AbortError") return; }
  }, [execute, id]);
  useEffect(() => { loadIncident(); }, [loadIncident]);
  if (isLoading && !incident) return <LoadingState />;
  if (error && !incident) return <ErrorState error={error} onRetry={loadIncident} />;
  if (!incident) return null;
  return <>
          <PageHeader title="Detalle de la incidencia"
                      description={getIncidentTypeLabel(incident.type)}
                      actions={<Button as={Link}
                                        to="/my-incidents"
                                        variant="secondary"
                                        className="btn-muni-cancel">
                                          <i className="bi bi-arrow-left me-2" aria-hidden="true" />
                                          Volver a mis incidencias
                                </Button>} />
                                <Card className="content-card">
                                  <Card.Body>
                                    <StatusBadge status={incident.state} />
                                    <Row className="gy-4 mt-1">
                                      <Col md={6}>
                                        <span className="detail-label">Fecha</span>
                                        <div>{formatDate(incident.date)}</div>
                                      </Col>
                                      <Col md={6}>
                                        <span className="detail-label">Área</span>
                                        <div>{incident.area?.name || incident.areaName || "—"}</div>
                                      </Col>
                                      <Col md={6}>
                                        <span className="detail-label">Operador asignado</span>
                                        <div>{fullName(incident.operator)}</div>
                                      </Col>
                                      <Col md={6}>
                                        <span className="detail-label">Dirección</span>
                                        <div>{incident.normalizedAddress || incident.address || "—"}</div>
                                      </Col>
                                      <Col xs={12}>
                                        <span className="detail-label">Descripción</span>
                                        <p className="preserve-lines mb-0">{incident.description}</p>
                                      </Col>
                                    </Row>
                                  </Card.Body>
                                </Card>
          </>;
};

export default MyIncidentDetailPage;
