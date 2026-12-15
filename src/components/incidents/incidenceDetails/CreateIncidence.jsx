import { API_URL, getApiHeaders, checkApiResponse } from "../../../services/apiClient";
import { toast } from "react-toastify";
import { useCallback, useEffect, useState } from "react";
import { Alert, Button } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import FeedbackAlert from "../../shared/FeedbackAlert";
import { INCIDENT_STATES, INCIDENT_TYPES } from "../../../constants/incidents";
import { useApiRequest } from "../../../hooks/useApiRequest";
import { asList, fullName } from "../../../utils/data";
import { getLocalToday } from "../../../utils/date";
import { validateIncident } from "../../../utils/validation";
import "./CreateIncidence.css";

const CreateIncidence = () => {
  const today = getLocalToday();
  const { dni } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState({ citizenDni: dni || "", operatorNLegajo: "", areaId: "", type: "", state: "Started", date: today, description: "", address: "", normalizedAddress: "", province: "Santa Fe", municipality: "Granadero Baigorria", locality: "Granadero Baigorria", latitude: null, longitude: null, locationVerified: false });
  const [options, setOptions] = useState({ operators: [], areas: [] });
  const [errors, setErrors] = useState({});
  const [locationMessage, setLocationMessage] = useState("");
  const { execute, isLoading, error, clearError } = useApiRequest();

  const loadOptions = useCallback(async () => {
    try {
      const response = await execute(async (signal) => {
        const [operators, areas] = await Promise.all([fetch(`${API_URL}/api/operators`, {
          method: "GET",
          headers: getApiHeaders(),
          signal,
        }).then(async (res) => {
          const data = res.status === 204 ? null : await (
            res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
          );
          return checkApiResponse(res, data === "" ? null : data);
        }), fetch(`${API_URL}/api/areas`, {
          method: "GET",
          headers: getApiHeaders(),
          signal,
        }).then(async (res) => {
          const data = res.status === 204 ? null : await (
            res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
          );
          return checkApiResponse(res, data === "" ? null : data);
        })]);
        return { operators, areas };
      });
      setOptions({ operators: asList(response.operators), areas: asList(response.areas) });
    } catch (requestError) { if (requestError.name === "AbortError") return; }
  }, [execute]);

  useEffect(() => { loadOptions(); }, [loadOptions]);

  const handleChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value, ...(target.name === "address" ? { normalizedAddress: "", latitude: null, longitude: null, locationVerified: false } : {}) }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
    if (target.name === "address") setLocationMessage("");
  };

  const handleNormalize = async () => {
    if (!values.address.trim()) { setErrors((current) => ({ ...current, address: "Ingresá una dirección." })); return; }
    try {
      const location = await execute((signal) => fetch(`${API_URL}/api/geography/normalize-address?${new URLSearchParams({ address: values.address })}`, {
        method: "GET",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setValues((current) => ({ ...current, normalizedAddress: location.normalizedAddress || location.address, province: location.province, municipality: location.municipality, locality: location.locality, latitude: location.latitude, longitude: location.longitude, locationVerified: true }));
      setErrors((current) => ({ ...current, address: undefined }));
      setLocationMessage("Dirección verificada correctamente.");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
      setValues((current) => ({ ...current, locationVerified: false }));
      setLocationMessage("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateIncident(values); setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      const response = await execute((signal) => fetch(`${API_URL}/api/incidents`, {
        method: "POST",
        headers: getApiHeaders(),
        body: JSON.stringify({ ...values, citizenDni: Number(dni), operatorNLegajo: Number(values.operatorNLegajo), areaId: Number(values.areaId), date: new Date(`${values.date}T00:00:00`).toISOString() }),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      toast.success("La incidencia fue creada correctamente.");
      navigate(`/incidents/${response.id}`, { replace: true });
    } catch (requestError) { if (requestError.name === "AbortError") return; }
  };

  return (
    <div className="container mt-4 pb-4">
      <div className="card shadow-sm rounded bg-white p-4">
        <h3 className="mb-4">Nueva Incidencia</h3>
        <FeedbackAlert error={error} onClose={clearError} />
        <form onSubmit={handleSubmit} noValidate>
          <div className="row mb-3">
            <div className="col-md-4">
              <label htmlFor="date" className="form-label">Fecha de Ingreso</label>
              <input type="date"
                      className={`form-control ${errors.date ? "is-invalid" : ""}`}
                      id="date"
                      name="date"
                      max={today}
                      value={values.date}
                      onChange={handleChange}
                      disabled={isLoading} />
                      {errors.date && <div className="invalid-feedback">{errors.date}</div>}
            </div>
            <div className="col-md-4">

              <label htmlFor="incidenceType" className="form-label">Tipo de Incidencia</label>
              <select className={`form-select ${errors.type ? "is-invalid" : ""}`}
                      id="incidenceType"
                      name="type"
                      value={values.type}
                      onChange={handleChange}
                      disabled={isLoading}>
                <option value="">Seleccionar tipo</option>
                {INCIDENT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
              </select>{errors.type && <div className="invalid-feedback">{errors.type}</div>}
            
            </div>
            <div className="col-md-4">
              <label htmlFor="incidenceState" className="form-label">Estado</label>
              <select className="form-select"
                      id="incidenceState"
                      name="state"
                      value={values.state}
                      onChange={handleChange}
                      disabled={isLoading}>
                      {INCIDENT_STATES.map((state) => <option key={state.value} value={state.value}>{state.label}</option>)}
              </select>
            </div>
          </div>
          <div className="row mb-3">
            <div className="col-md-6">
              <label htmlFor="area" className="form-label">Área</label>
              <select className={`form-select ${errors.areaId ? "is-invalid" : ""}`}
                      id="area"
                      name="areaId"
                      value={values.areaId}
                      onChange={handleChange}
                      disabled={isLoading}>
                <option value="">Seleccionar área</option>
                {options.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}
              </select>{errors.areaId && <div className="invalid-feedback">{errors.areaId}</div>}
            </div>
            <div className="col-md-6">
              <label htmlFor="operator" className="form-label">Operador a Cargo</label>
              <select className={`form-select ${errors.operatorNLegajo ? "is-invalid" : ""}`}
                      id="operator"
                      name="operatorNLegajo"
                      value={values.operatorNLegajo}
                      onChange={handleChange}
                      disabled={isLoading}>
                        <option value="">Seleccionar operador</option>
                        {options.operators.map((operator) => <option key={operator.nLegajo}
                                                                    value={operator.nLegajo}>{fullName(operator)}</option>)}
              </select>
              {errors.operatorNLegajo && <div className="invalid-feedback">{errors.operatorNLegajo}</div>}
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="address" className="form-label">Dirección</label>
            <div className="d-flex gap-2">
            <input className={`form-control ${errors.address ? "is-invalid" : ""}`} id="address"
                                                                                    name="address" 
                                                                                    value={values.address}
                                                                                    onChange={handleChange}
                                                                                    disabled={isLoading} />
            <Button type="button"
                    variant="outline-primary"
                    onClick={handleNormalize}
                    disabled={isLoading}>
                      Validar
            </Button>
            </div>{errors.address && <div className="invalid-feedback d-block">{errors.address}</div>}
          </div>

          {locationMessage && <Alert variant={values.locationVerified ? "success" : "warning"}>{locationMessage}</Alert>}
          <div className="mb-3">
            <label htmlFor="description" className="form-label">Observación</label>
            <textarea className={`form-control ${errors.description ? "is-invalid" : ""}`}
                      id="description"
                      name="description"
                      rows="4"
                      value={values.description}
                      onChange={handleChange}
                      maxLength={1000}
                      disabled={isLoading} />
                      {errors.description && <div className="invalid-feedback">{errors.description}</div>}
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <Button variant="secondary"
                    className="btn-muni-cancel"
                    onClick={() => navigate(`/citizens/${dni}`)}
                    disabled={isLoading}>
                    Cancelar
            </Button>
            <Button type="submit"
                    className="btn-muni-action"
                    disabled={isLoading}>{isLoading ? "Guardando…" : "Guardar Incidencia"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateIncidence;
