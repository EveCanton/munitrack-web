import { API_URL, getApiHeaders, checkApiResponse } from "../../../services/apiClient";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../../shared/PageState";
import { useApiRequest } from "../../../hooks/useApiRequest";
import CitizenProfile from "../../citizens/citizenDetails/CitizenProfile";
import CreateIncidence from "./CreateIncidence";

const IncidenceDetails = () => {
  const { dni } = useParams();
  const [citizen, setCitizen] = useState(null);
  const { execute, isLoading, error } = useApiRequest();
  const loadCitizen = useCallback(async () => {
    try { setCitizen(await execute((signal) => fetch(`${API_URL}/api/citizens/${encodeURIComponent(dni)}`, {
      method: "GET",
      headers: getApiHeaders(),
      signal,
    }).then(async (res) => {
      const data = res.status === 204 ? null : await (
        res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
      );
      return checkApiResponse(res, data === "" ? null : data);
    }))); }
    catch (requestError) { if (requestError.name === "AbortError") return; }
  }, [dni, execute]);
  useEffect(() => { loadCitizen(); }, [loadCitizen]);
  if (isLoading && !citizen) return <LoadingState message="Cargando ciudadano…" />;
  if (error && !citizen) return <ErrorState error={error} onRetry={loadCitizen} />;
  if (!citizen) return null;
  return <div className="legacy-page-background py-3"><CitizenProfile citizen={citizen} onUpdated={setCitizen} /><CreateIncidence /></div>;
};

export default IncidenceDetails;
