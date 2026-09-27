import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Card, Col, Form, Row, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import ConfirmModal from "../../components/shared/ConfirmModal";
import FeedbackAlert from "../../components/shared/FeedbackAlert";
import PageHeader from "../../components/shared/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../../components/shared/PageState";
import StatusBadge from "../../components/shared/StatusBadge";
import { INCIDENT_STATES, getIncidentTypeLabel } from "../../constants/incidents";
import { useApiRequest } from "../../hooks/useApiRequest";
import { incidentService } from "../../services/incidentService";
import { asList, formatDate, fullName } from "../../utils/data";

const IncidentsPage = () => {
  const [incidents, setIncidents] = useState([]);
  const [filters, setFilters] = useState({ search: "", state: "" });
  const [incidentToDelete, setIncidentToDelete] = useState(null);
  const [success, setSuccess] = useState("");
  const { execute, isLoading, error, clearError } = useApiRequest();

  const loadIncidents = useCallback(async () => {
    try {
      const response = await execute((signal) => incidentService.getAll({ signal }));
      setIncidents(asList(response));
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  }, [execute]);

  useEffect(() => { loadIncidents(); }, [loadIncidents]);

  const filteredIncidents = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return incidents.filter((incident) => {
      const matchesState = !filters.state || incident.state === filters.state;
      const matchesSearch = !query || [incident.id, incident.description, incident.citizen?.dni, fullName(incident.citizen), incident.area?.name, incident.address]
        .some((value) => String(value ?? "").toLowerCase().includes(query));
      return matchesState && matchesSearch;
    });
  }, [filters, incidents]);

  const handleDelete = async () => {
    if (!incidentToDelete) return;
    try {
      await execute((signal) => incidentService.remove(incidentToDelete.id, { signal }));
      setIncidents((current) => current.filter((item) => item.id !== incidentToDelete.id));
      setIncidentToDelete(null);
      setSuccess("La incidencia fue dada de baja correctamente.");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  return (
    <>
      <PageHeader title="Incidencias" description="Consultá, filtrá y actualizá las incidencias municipales." />
      <FeedbackAlert error={error} success={success} onClose={() => { clearError(); setSuccess(""); }} />
      <Card className="content-card"><Card.Body>
        <Row className="g-3 mb-3">
          <Col md={8}><Form.Control aria-label="Buscar incidencias" placeholder="Buscar por ID, ciudadano, área, dirección o descripción" value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} /></Col>
          <Col md={4}><Form.Select aria-label="Filtrar por estado" value={filters.state} onChange={(event) => setFilters((current) => ({ ...current, state: event.target.value }))}><option value="">Todos los estados</option>{INCIDENT_STATES.map((state) => <option key={state.value} value={state.value}>{state.label}</option>)}</Form.Select></Col>
        </Row>
        {isLoading && incidents.length === 0 ? <LoadingState /> : error && incidents.length === 0 ? <ErrorState error={error} onRetry={loadIncidents} /> : filteredIncidents.length === 0 ? <EmptyState message="No hay incidencias que coincidan con los filtros." /> : (
          <div className="table-responsive"><Table hover className="align-middle"><thead><tr><th>ID</th><th>Fecha</th><th>Tipo</th><th>Ciudadano</th><th>Área</th><th>Estado</th><th className="text-end">Acciones</th></tr></thead><tbody>
            {filteredIncidents.map((incident) => <tr key={incident.id}><td>#{incident.id}</td><td>{formatDate(incident.date)}</td><td>{getIncidentTypeLabel(incident.type)}</td><td>{fullName(incident.citizen)}<small className="d-block text-secondary">{incident.citizen?.dni}</small></td><td>{incident.area?.name || incident.areaName || "—"}</td><td><StatusBadge status={incident.state} /></td><td className="table-actions"><Button as={Link} to={`/incidents/${incident.id}`} variant="outline-primary" size="sm">Ver</Button><Button as={Link} to={`/incidents/${incident.id}/edit`} variant="outline-secondary" size="sm">Editar</Button><Button variant="outline-danger" size="sm" onClick={() => setIncidentToDelete(incident)}>Dar de baja</Button></td></tr>)}
          </tbody></Table></div>
        )}
      </Card.Body></Card>
      <ConfirmModal show={Boolean(incidentToDelete)} title="Dar de baja la incidencia" message={`¿Confirmás la baja de la incidencia #${incidentToDelete?.id}? El registro histórico se conservará.`} confirmLabel="Dar de baja" isLoading={isLoading} onCancel={() => setIncidentToDelete(null)} onConfirm={handleDelete} />
    </>
  );
};

export default IncidentsPage;
