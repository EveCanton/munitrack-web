import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Row } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/shared/PageHeader";
import { ErrorState, LoadingState } from "../../components/shared/PageState";
import StatusBadge from "../../components/shared/StatusBadge";
import { useApiRequest } from "../../hooks/useApiRequest";
import { citizenService } from "../../services/citizenService";
import { formatDate, fullName } from "../../utils/data";

const CitizenDetailPage = () => {
  const { dni } = useParams();
  const [citizen, setCitizen] = useState(null);
  const { execute, isLoading, error } = useApiRequest();

  const loadCitizen = useCallback(async () => {
    try {
      const response = await execute((signal) => citizenService.getById(dni, { signal }));
      setCitizen(response);
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  }, [dni, execute]);

  useEffect(() => { loadCitizen(); }, [loadCitizen]);

  if (isLoading && !citizen) return <LoadingState />;
  if (error && !citizen) return <ErrorState error={error} onRetry={loadCitizen} />;
  if (!citizen) return null;

  const incidents = Array.isArray(citizen.incidents) ? citizen.incidents : [];

  return (
    <>
      <PageHeader
        title={fullName(citizen)}
        description={`DNI ${citizen.dni}`}
        actions={<><Button as={Link} to={`/citizens/${dni}/edit`} variant="outline-primary">Editar datos</Button><Button as={Link} to={`/citizens/${dni}/incidents/new`}>Nueva incidencia</Button></>}
      />
      <Card className="content-card mb-4">
        <Card.Body>
          <Row className="gy-3">
            <Col md={4}><span className="detail-label">Email</span><div>{citizen.email || "—"}</div></Col>
            <Col md={4}><span className="detail-label">Teléfono</span><div>{citizen.phone || "—"}</div></Col>
            <Col md={4}><span className="detail-label">Dirección</span><div>{citizen.address || "—"}</div></Col>
          </Row>
        </Card.Body>
      </Card>
      <h2 className="h4 mb-3">Incidencias del ciudadano</h2>
      {incidents.length === 0 ? (
        <div className="empty-state">Este ciudadano todavía no tiene incidencias.</div>
      ) : (
        <div className="resource-grid">
          {incidents.map((incident) => (
            <Card className="content-card" key={incident.id}>
              <Card.Body>
                <div className="d-flex justify-content-between gap-3"><strong>{incident.type}</strong><StatusBadge status={incident.state} /></div>
                <p className="text-secondary my-2">{formatDate(incident.date)}</p>
                <p>{incident.description}</p>
                <Button as={Link} to={`/incidents/${incident.id}`} variant="outline-primary" size="sm">Ver detalle</Button>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}
    </>
  );
};

export default CitizenDetailPage;
