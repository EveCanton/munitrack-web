import { API_URL, getApiHeaders, checkApiResponse } from "../../services/apiClient";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import PageHeader from "../../components/shared/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../../components/shared/PageState";
import StatusBadge from "../../components/shared/StatusBadge";
import { INCIDENT_STATES, getIncidentTypeLabel } from "../../constants/incidents";
import { useApiRequest } from "../../hooks/useApiRequest";
import { asList, formatDate } from "../../utils/data";

const MyIncidentsPage = () => {
  const [incidents, setIncidents] = useState([]);
  const [stateFilter, setStateFilter] = useState("");
  const { execute, isLoading, error } = useApiRequest();

  const loadIncidents = useCallback(async () => {
    try { setIncidents(asList(await execute((signal) => fetch(`${API_URL}/api/citizens/me/incidents`, {
      method: "GET",
      headers: getApiHeaders(),
      signal,
    }).then(async (res) => {
      const data = res.status === 204 ? null : await (
        res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
      );
      return checkApiResponse(res, data === "" ? null : data);
    })))); }
    catch (requestError) { if (requestError.name === "AbortError") return; }
  }, [execute]);

  useEffect(() => { loadIncidents(); }, [loadIncidents]);
  const visibleIncidents = useMemo(() => stateFilter ? incidents.filter((item) => item.state === stateFilter) : incidents, [incidents, stateFilter]);

  const handleStateFilterChange = (event) => {
    setStateFilter(event.target.value);
  };

  return <>
          <PageHeader title="Mis incidencias"
                      description="Consultá el avance de tus solicitudes municipales."
                      actions={
                        <Form.Select aria-label="Filtrar por estado"
                                      value={stateFilter}
                                      onChange={handleStateFilterChange}>
                          <option value="">Todos los estados</option>
                          {INCIDENT_STATES.map((state) =>
                          <option value={state.value}
                                  key={state.value}>{state.label}
                          </option>)}
                          </Form.Select>} />
                          {isLoading && incidents.length === 0 ?
                            <LoadingState /> : error && incidents.length === 0 ?
                              <ErrorState error={error} onRetry={loadIncidents} /> : visibleIncidents.length === 0 ?
                              <EmptyState message="No tenés incidencias que coincidan con el filtro." /> :
                                <Row className="g-3">{visibleIncidents.map((incident) =>
                                  <Col md={6} xl={4} key={incident.id}>
                                    <Card className="content-card h-100">
                                      <Card.Body className="d-flex flex-column">
                                        <div className="citizen-incident-heading d-flex align-items-start justify-content-between gap-3">
                                          <h2 className="h5">{getIncidentTypeLabel(incident.type)}</h2>
                                          <StatusBadge status={incident.state} />
                                            </div>
                                              <p className="text-secondary">{formatDate(incident.date)}</p>
                                              <p className="clamped-text flex-grow-1">{incident.description}</p>
                                              <Link className="incident-detail-link"
                                                    to={`/my-incidents/${incident.id}`}>
                                                      Ver detalle
                                              </Link>
                                      </Card.Body>
                                    </Card>
                                  </Col>)}
                                </Row>}
          </>;
};

export default MyIncidentsPage;
