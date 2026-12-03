import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../../shared/PageState";
import { useApiRequest } from "../../../hooks/useApiRequest";
import { citizenService } from "../../../services/citizenService";
import { incidentService } from "../../../services/incidentService";
import { asList } from "../../../utils/data";
import CitizenIncidents from "./CitizenIncidents";
import CitizenProfile from "./CitizenProfile";
import "./CitizenDetails.css";

const CitizenDetails = () => {
  const { dni } = useParams();
  const [citizen, setCitizen] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const { execute, isLoading, error } = useApiRequest();

  const loadCitizen = useCallback(async () => {
    try {
      const response = await execute(async (signal) => {
        const [citizenResponse, incidentsResponse] = await Promise.all([
          citizenService.getById(dni, { signal }),
          incidentService.getAll({ signal }),
        ]);
        return { citizenResponse, incidentsResponse };
      });
      setCitizen(response.citizenResponse);
      setIncidents(asList(response.incidentsResponse).filter((item) => String(item.citizenDni || item.citizen?.dni) === String(dni)));
    } catch (requestError) { if (requestError.name === "AbortError") return; }
  }, [dni, execute]);

  useEffect(() => { loadCitizen(); }, [loadCitizen]);

  if (isLoading && !citizen) return <LoadingState message="Cargando ciudadano…" />;
  if (error && !citizen) return <ErrorState error={error} onRetry={loadCitizen} />;
  if (!citizen) return null;

  return (
    <div className="citizen-details-page legacy-page-background py-3">
      <CitizenProfile citizen={citizen} onUpdated={setCitizen} />
      <CitizenIncidents citizen={citizen} incidents={incidents} />
    </div>
  );
};

export default CitizenDetails;
