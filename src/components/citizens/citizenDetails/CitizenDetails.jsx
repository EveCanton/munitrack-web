import { API_URL, getApiHeaders, checkApiResponse } from "../../../services/apiClient";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../../shared/PageState";
import { useApiRequest } from "../../../hooks/useApiRequest";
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
          fetch(`${API_URL}/api/citizens/${encodeURIComponent(dni)}`, {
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
