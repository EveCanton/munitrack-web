import { API_URL, getApiHeaders, checkApiResponse } from "../../services/apiClient";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Row } from "react-bootstrap";
import { Link, useLocation, useParams } from "react-router-dom";
import PageHeader from "../../components/shared/PageHeader";
import { ErrorState, LoadingState } from "../../components/shared/PageState";
import StatusBadge from "../../components/shared/StatusBadge";
import { getIncidentTypeLabel } from "../../constants/incidents";
import { useApiRequest } from "../../hooks/useApiRequest";
import { formatDate, fullName } from "../../utils/data";

const Detail = ({ label, children }) => <Col md={6} lg={4}><span className="detail-label">{label}</span><div>{children || "—"}</div></Col>;

const IncidentDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const returnToCitizen = location.state?.returnToCitizen;
  const [incident, setIncident] = useState(null);
  const { execute, isLoading, error } = useApiRequest();

  const loadIncident = useCallback(async () => {
    try { setIncident(await execute((signal) => fetch(`${API_URL}/api/incidents/${encodeURIComponent(id)}`, {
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
  if (isLoading && !incident) return <div className="container py-4"><LoadingState /></div>;
  if (error && !incident) return <div className="container py-4"><ErrorState error={error} onRetry={loadIncident} /></div>;
  if (!incident) return null;

  return <div className="container py-4">
            <PageHeader title={`Incidencia #${incident.id}`}
                        description={getIncidentTypeLabel(incident.type)}
                        actions={<>
              <Button className="btn-muni-cancel"
                      variant="secondary"
                      as={Link}
                      to={returnToCitizen ? `/citizens/${returnToCitizen}` : "/incidents"}>
                <i className="bi bi-arrow-left me-2" aria-hidden="true" />
                {returnToCitizen ? "Volver al ciudadano" : "Volver a incidencias"}
              </Button>
              <Button className="btn-muni-action"
                      as={Link}
                      to={`/incidents/${id}/edit`}
                      state={location.state}>Editar incidencia
              </Button></>} />
              <Card className="content-card">
                <Card.Body>
                  <div className="mb-4">
                    <StatusBadge status={incident.state} />
                  </div>
                  <Row className="gy-4">
                    <Detail label="Tipo">{getIncidentTypeLabel(incident.type)}</Detail>
                    <Detail label="Fecha">{formatDate(incident.date)}</Detail>
                    <Detail label="Ciudadano">{fullName(incident.citizen)} {incident.citizen?.dni && `— ${incident.citizen.dni}`}</Detail>
                    <Detail label="Operador">{fullName(incident.operator)}</Detail>
                    <Detail label="Área">{incident.area?.name || incident.areaName}</Detail>
                    <Detail label="Dirección">{incident.normalizedAddress || incident.address}</Detail>
                    <Detail label="Ubicación verificada">{incident.locationVerified ? "Sí" : "No"}</Detail>
                    <Col xs={12}><span className="detail-label">Descripción</span><p className="mb-0 preserve-lines">{incident.description}</p></Col>
                  </Row>
                </Card.Body>
              </Card>
            </div>;
};

export default IncidentDetailPage;
