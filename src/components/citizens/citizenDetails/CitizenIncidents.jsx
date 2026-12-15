import { useNavigate } from "react-router-dom";
import StatusBadge from "../../shared/StatusBadge";
import { getIncidentTypeLabel } from "../../../constants/incidents";
import { formatDate, fullName } from "../../../utils/data";
import "./CitizenDetails.css";

const CitizenIncidents = ({ citizen, incidents }) => {
  const navigate = useNavigate();
  return (
    <div className="container mt-4">
      <div className="card shadow rounded bg-white">
        <div className="card-body">
        <h3 className="card-title mb-3">Lista de Incidencias</h3>
        <div className="table-responsive mobile-records">
          <table className="table table-striped table-bordered mb-0">
          <thead className="table-primary">
            <tr>
              <th>Fecha de Ingreso</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th>Observación</th>
              <th>Área</th>
              <th>Operador</th>
              <th>Acciones</th>
              </tr></thead>
          <tbody>
            {incidents.length > 0 ? incidents.map((incidence) => (
              <tr key={incidence.id}>
                <td data-label="Fecha de ingreso">{formatDate(incidence.date)}</td>
                <td data-label="Tipo">{getIncidentTypeLabel(incidence.type)}</td>
                <td data-label="Estado"><StatusBadge status={incidence.state} /></td>
                <td data-label="Observación">{incidence.description}</td>
                <td data-label="Área">{incidence.area?.name || "—"}</td>
                <td data-label="Operador">{fullName(incidence.operator)}</td>
                <td data-label="Acciones">
                  <button className="btn btn-sm btn-outline-primary"
                          onClick={() => navigate(`/incidents/${incidence.id}`, { state: { returnToCitizen: citizen.dni } })}>
                            Ver
                  </button>
                </td>
              </tr>
            )) : <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">Este ciudadano todavía no tiene incidencias registradas.</td>
                </tr>}
          </tbody>
        </table>
        </div>
        </div>
      </div>
      <div className="d-flex justify-content-end mt-3 mb-3">
        <button className="btn btn-primary btn-muni-action" onClick={() => navigate(`/citizens/${citizen.dni}/incidents/new`)}>
          <i className="bi bi-plus-lg me-2" aria-hidden="true"/>
          Agregar incidencia
        </button>
      </div>
    </div>
  );
};

export default CitizenIncidents;
