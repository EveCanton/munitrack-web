import { API_URL, getApiHeaders, checkApiResponse } from "../../../services/apiClient";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Form, InputGroup, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import FeedbackAlert from "../../shared/FeedbackAlert";
import { LoadingState } from "../../shared/PageState";
import StatusBadge from "../../shared/StatusBadge";
import { useApiRequest } from "../../../hooks/useApiRequest";
import { asList, formatDate } from "../../../utils/data";
import { getIncidentTypeLabel } from "../../../constants/incidents";
import "./CitizenSearch.css";

const CitizenSearch = () => {
  const [search, setSearch] = useState("");
  const [citizens, setCitizens] = useState([]);
  const [incidents, setIncidents] = useState([]);

  const { execute, isLoading, error, clearError } = useApiRequest();
  const navigate = useNavigate();

  const loadDashboard = useCallback(async () => {
    try {
      const response = await execute(async (signal) => {
        const [citizenResponse, incidentResponse] = await Promise.all([
          fetch(`${API_URL}/api/citizens`, {
            method: "GET",
            headers: getApiHeaders(),
            signal,
          }).then(async (res) => {
            const data = res.status === 204 ? null : await (
              res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
            );
            return checkApiResponse(res, data === "" ? null : data);
          }),
          fetch(`${API_URL}/api/incidents`, {
            method: "GET",
            headers: getApiHeaders(),
            signal,
          }).then(async (res) => {
            const data = res.status === 204 ? null : await (
              res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
            );
            return checkApiResponse(res, data === "" ? null : data);
          }),
        ]);
        return { citizenResponse, incidentResponse };
      });
      setCitizens(asList(response.citizenResponse));
      setIncidents(asList(response.incidentResponse));
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  }, [execute]);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const recentIncidents = [...incidents]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4);
  const statusSummaries = [
    { label: "Incidencias iniciadas", state: "Started", color: "warning" },
    { label: "En proceso", state: "InProgress", color: "info" },
    { label: "Finalizadas", state: "Done", color: "success" },
  ];

  const handleSubmit = (event) => {
    event.preventDefault();
    const dni = search.trim(); //elimina esapcio en blanco
    if (!/^\d{7,8}$/.test(dni)) return;
    const citizen = citizens.find((item) => String(item.dni) === dni);
    navigate(citizen ? `/citizens/${dni}` : "/user-not-found", citizen ? undefined : { state: { dni } });
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value.replace(/\D/g, ""));
  };

  return (
    <div className="citizen-search-page">
      <div className="container py-4">
        <FeedbackAlert error={error}
                       onClose={clearError} />
        <Card className="p-3 shadow-sm mb-3" style={{ borderRadius: "12px" }}>

          <Form className="mb-0" onSubmit={handleSubmit}>
            <InputGroup>
              <Form.Control type="text"
                            inputMode="numeric"
                            required
                            pattern="[0-9]{7,8}" //entre 7 y 8 números
                            maxLength={8}
                            title="Ingresá un DNI de 7 u 8 dígitos"
                            placeholder="Ingresar DNI..."
                            onChange={handleSearchChange}
                            value={search}
                            aria-label="DNI del ciudadano" />

              <Button id="buttonEnter"
                      className="btn-muni-action d-flex align-items-center gap-2"
                      type="submit">
                <i className="bi bi-search" aria-hidden="true" /> Consultar Ciudadano
              </Button>
            </InputGroup>
          </Form>
        </Card>

        {isLoading && citizens.length === 0 ? <LoadingState message="Cargando dashboard…" /> : (
          <Row>
            <Col md={8}>
              <Card className="p-3 shadow-sm mb-3" style={{ borderRadius: "12px" }}>
                <h6 className="fw-bold">Consultas recientes</h6>
                <div className="table-responsive mobile-records">
                  <table className="table table-sm mb-0">
                    <thead>
                      <tr>
                        <th>DNI</th>
                        <th>Fecha</th>
                        <th>Tipo de Incidencia</th>
                        <th>Estado</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentIncidents.map((incident) => (
                        <tr key={incident.id}>
                          <td data-label="DNI">{incident.citizenDni || incident.citizen?.dni}</td>
                          <td data-label="Fecha">{formatDate(incident.date)}</td>
                          <td data-label="Tipo de incidencia">{getIncidentTypeLabel(incident.type)}</td>
                          <td data-label="Estado"><StatusBadge status={incident.state} /></td>
                        </tr>
                      ))}
                      {incidents.length === 0 &&
                        <tr>
                          <td colSpan="4" className="text-center text-muted py-4">Todavía no hay incidencias registradas.</td>
                        </tr>}
                    </tbody>
                  </table>
                </div>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="p-3 shadow-sm d-flex flex-column justify-content-center align-items-center" style={{ borderRadius: "12px", minHeight: "150px" }}>
                <h6 className="fw-bold">Ciudadanos Ingresados</h6>
                <h2 className="text-success" id="number">{citizens.length}</h2>
                <p className="text-muted mb-0">Registros activos</p>
              </Card>
            </Col>
          </Row>
        )}
        <Row className="g-3 mt-1">
          {statusSummaries.map(({ label, state, color }) => (
            <Col md={4} key={state}>
              <Card className="p-3 shadow-sm h-100" style={{ borderRadius: "12px" }}>
                <h6 className="fw-bold">{label}</h6>
                <strong className={`fs-2 text-${color}`}>
                  {incidents.filter((incident) => incident.state === state).length}
                </strong>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
};

export default CitizenSearch;
