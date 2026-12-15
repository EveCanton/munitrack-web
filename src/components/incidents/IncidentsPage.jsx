import { API_URL, getApiHeaders, checkApiResponse } from "../../services/apiClient";
import { toast } from "react-toastify";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Card, Col, Form, Row, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import ConfirmModal from "../../components/shared/ConfirmModal";
import FeedbackAlert from "../../components/shared/FeedbackAlert";
import PageHeader from "../../components/shared/PageHeader";
import ListPagination from "../../components/shared/ListPagination";
import { usePagination } from "../../hooks/usePagination";
import { EmptyState, ErrorState, LoadingState } from "../../components/shared/PageState";
import StatusBadge from "../../components/shared/StatusBadge";
import { INCIDENT_STATES, getIncidentTypeLabel } from "../../constants/incidents";
import { useApiRequest } from "../../hooks/useApiRequest";
import { asList, formatDate, fullName } from "../../utils/data";

const IncidentsPage = () => {
  const [incidents, setIncidents] = useState([]);
  const [filters, setFilters] = useState({ search: "", state: "" });
  const [incidentToDelete, setIncidentToDelete] = useState(null);
  const { execute, isLoading, error, clearError } = useApiRequest();

  const loadIncidents = useCallback(async () => {
    try {
      const response = await execute((signal) => fetch(`${API_URL}/api/incidents`, {
        method: "GET",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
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
      const matchesSearch = !query || [incident.id, incident.citizen?.dni, fullName(incident.citizen), incident.area?.name, incident.address]
        .some((value) => String(value ?? "").toLowerCase().includes(query));
      return matchesState && matchesSearch;
    });
  }, [filters, incidents]);

  const pagination = usePagination(filteredIncidents);

  const handleDelete = async () => {
    if (!incidentToDelete) return;
    try {
      await execute((signal) => fetch(`${API_URL}/api/incidents/${encodeURIComponent(incidentToDelete.id)}`, {
        method: "DELETE",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setIncidents((current) => current.filter((item) => item.id !== incidentToDelete.id));
      setIncidentToDelete(null);
      toast.success("La incidencia fue dada de baja correctamente.");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setFilters((current) => ({ ...current, search: value }));
    pagination.setPage(1);
  };

  const handleStateChange = (event) => {
    const value = event.target.value;
    setFilters((current) => ({ ...current, state: value }));
    pagination.setPage(1);
  };

  return (
    <div className="container py-4">
      <PageHeader title="Incidencias" description="Consultá, filtrá y actualizá las incidencias municipales." />
      <FeedbackAlert error={incidents.length > 0 ? error : null} onClose={clearError} />
      <Card className="content-card">
        <Card.Body>
          <Row className="g-3 mb-3">
            <Col md={8}>
              <Form.Control aria-label="Buscar incidencias"
                            placeholder="Buscar por ID, ciudadano, área o dirección"
                            value={filters.search}
                            onChange={handleSearchChange} />
            </Col>
            <Col md={4}>
              <Form.Select aria-label="Filtrar por estado"
                          value={filters.state}
                          onChange={handleStateChange}>
                <option value="">Todos los estados</option>
                {INCIDENT_STATES.map((state) => <option key={state.value} value={state.value}>{state.label}</option>)}
              </Form.Select>
            </Col>
          </Row>
        {isLoading && incidents.length === 0 ?
        <LoadingState /> : error && incidents.length === 0 ? <ErrorState error={error} onRetry={loadIncidents} /> : filteredIncidents.length === 0 ? <EmptyState message="No hay incidencias que coincidan con los filtros." /> : (
          <div className="table-responsive mobile-records">
            <Table hover className="align-middle">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Tipo</th>
                  <th>Ciudadano</th>
                  <th>Área</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
              {pagination.items.map((incident) =>
                <tr key={incident.id}>
                  <td data-label="ID">#{incident.id}</td>
                  <td data-label="Fecha">{formatDate(incident.date)}</td>
                  <td data-label="Tipo">{getIncidentTypeLabel(incident.type)}</td>
                  <td data-label="Ciudadano">
                    {fullName(incident.citizen)}
                  <small className="d-block text-secondary">
                    {incident.citizen?.dni}
                  </small>
                  </td>
                  <td data-label="Área">{incident.area?.name || incident.areaName || "—"}</td>
                  <td data-label="Estado"><StatusBadge status={incident.state} /></td>
                  <td data-label="Acciones">
                    <div className="table-actions">
                      <Button as={Link}
                              to={`/incidents/${incident.id}`}
                              variant="outline-primary"
                              size="sm">
                                Ver
                      </Button>
                      <Button as={Link}
                              to={`/incidents/${incident.id}/edit`}
                              variant="outline-secondary"
                              size="sm">
                                Editar
                      </Button>
                      <Button variant="outline-danger"
                              size="sm"
                              onClick={() => setIncidentToDelete(incident)}>
                                Dar de baja
                      </Button>
                    </div>
                  </td>
                </tr>)}
              </tbody>
            </Table>
          </div>
        )}
        <ListPagination {...pagination} />
      </Card.Body></Card>
      <ConfirmModal show={Boolean(incidentToDelete)}
                    title="Dar de baja la incidencia"
                    message={`¿Confirmás la baja de la incidencia #${incidentToDelete?.id}? El registro histórico se conservará.`}
                    confirmLabel="Dar de baja"
                    isLoading={isLoading}
                    onCancel={() => setIncidentToDelete(null)}
                    onConfirm={handleDelete} />
    </div>
  );
};

export default IncidentsPage;
