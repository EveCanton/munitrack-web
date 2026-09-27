import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Row } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/shared/PageHeader";
import { ErrorState, LoadingState } from "../../components/shared/PageState";
import StatusBadge from "../../components/shared/StatusBadge";
import { getIncidentTypeLabel } from "../../constants/incidents";
import { useApiRequest } from "../../hooks/useApiRequest";
import { incidentService } from "../../services/incidentService";
import { formatDate, fullName } from "../../utils/data";

const Detail = ({ label, children }) => <Col md={6} lg={4}><span className="detail-label">{label}</span><div>{children || "—"}</div></Col>;

const IncidentDetailPage = () => {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const { execute, isLoading, error } = useApiRequest();

  const loadIncident = useCallback(async () => {
    try { setIncident(await execute((signal) => incidentService.getById(id, { signal }))); }
    catch (requestError) { if (requestError.name === "AbortError") return; }
  }, [execute, id]);

  useEffect(() => { loadIncident(); }, [loadIncident]);
  if (isLoading && !incident) return <LoadingState />;
  if (error && !incident) return <ErrorState error={error} onRetry={loadIncident} />;
  if (!incident) return null;

  return <><PageHeader title={`Incidencia #${incident.id}`} description={getIncidentTypeLabel(incident.type)} actions={<Button as={Link} to={`/incidents/${id}/edit`}>Editar incidencia</Button>} /><Card className="content-card"><Card.Body><div className="mb-4"><StatusBadge status={incident.state} /></div><Row className="gy-4"><Detail label="Fecha">{formatDate(incident.date)}</Detail><Detail label="Ciudadano">{fullName(incident.citizen)} {incident.citizen?.dni && `— ${incident.citizen.dni}`}</Detail><Detail label="Operador">{fullName(incident.operator)}</Detail><Detail label="Área">{incident.area?.name || incident.areaName}</Detail><Detail label="Dirección">{incident.normalizedAddress || incident.address}</Detail><Detail label="Ubicación verificada">{incident.locationVerified ? "Sí" : "No"}</Detail><Col xs={12}><span className="detail-label">Descripción</span><p className="mb-0 preserve-lines">{incident.description}</p></Col></Row></Card.Body></Card></>;
};

export default IncidentDetailPage;
