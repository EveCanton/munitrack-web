import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, Col, Row, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import PageHeader from "../../components/shared/PageHeader";
import { ErrorState, LoadingState } from "../../components/shared/PageState";
import StatusBadge from "../../components/shared/StatusBadge";
import { getIncidentTypeLabel } from "../../constants/incidents";
import { useApiRequest } from "../../hooks/useApiRequest";
import { citizenService } from "../../services/citizenService";
import { incidentService } from "../../services/incidentService";
import { asList, formatDate, fullName } from "../../utils/data";

const DashboardPage = () => {
  const [data, setData] = useState({ citizens: [], incidents: [] });
  const { execute, isLoading, error } = useApiRequest();

  const loadDashboard = useCallback(async () => {
    try {
      const response = await execute(async (signal) => {
        const [citizens, incidents] = await Promise.all([
          citizenService.getAll({ signal }), incidentService.getAll({ signal }),
        ]);
        return { citizens: asList(citizens), incidents: asList(incidents) };
      });
      setData(response);
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  }, [execute]);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const summary = useMemo(() => ({
    citizens: data.citizens.length,
    started: data.incidents.filter((item) => item.state === "Started").length,
    inProgress: data.incidents.filter((item) => item.state === "InProgress").length,
    done: data.incidents.filter((item) => item.state === "Done").length,
  }), [data]);

  const recentIncidents = useMemo(() => [...data.incidents]
    .sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5), [data.incidents]);

  if (isLoading && data.citizens.length === 0 && data.incidents.length === 0) return <LoadingState message="Cargando dashboard…" />;
  if (error && data.citizens.length === 0 && data.incidents.length === 0) return <ErrorState error={error} onRetry={loadDashboard} />;

  const cards = [
    ["Ciudadanos registrados", summary.citizens, "bi-people", "primary"],
    ["Incidencias iniciadas", summary.started, "bi-inbox", "warning"],
    ["En proceso", summary.inProgress, "bi-arrow-repeat", "info"],
    ["Finalizadas", summary.done, "bi-check-circle", "success"],
  ];

  return <><PageHeader title="Dashboard" description="Resumen actualizado de la actividad municipal." /><Row className="g-3 mb-4">{cards.map(([label, value, icon, color]) => <Col sm={6} xl={3} key={label}><Card className="summary-card"><Card.Body><div className={`summary-icon text-${color}`}><i className={`bi ${icon}`} /></div><div><span>{label}</span><strong>{value}</strong></div></Card.Body></Card></Col>)}</Row><Card className="content-card"><Card.Body><h2 className="h5 mb-3">Actividad reciente</h2>{recentIncidents.length === 0 ? <div className="empty-state">Todavía no hay incidencias registradas.</div> : <div className="table-responsive"><Table hover className="align-middle mb-0"><thead><tr><th>Fecha</th><th>Tipo</th><th>Ciudadano</th><th>Estado</th><th></th></tr></thead><tbody>{recentIncidents.map((incident) => <tr key={incident.id}><td>{formatDate(incident.date)}</td><td>{getIncidentTypeLabel(incident.type)}</td><td>{fullName(incident.citizen)}</td><td><StatusBadge status={incident.state} /></td><td className="text-end"><Link to={`/incidents/${incident.id}`}>Ver detalle</Link></td></tr>)}</tbody></Table></div>}</Card.Body></Card></>;
};

export default DashboardPage;
