import { API_URL, getApiHeaders, checkApiResponse } from "../../../services/apiClient";
import { toast } from "react-toastify";
import { useCallback, useEffect, useState } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import ConfirmModal from "../../shared/ConfirmModal";
import ListPagination from "../../shared/ListPagination";
import { usePagination } from "../../../hooks/usePagination";
import FeedbackAlert from "../../shared/FeedbackAlert";
import { ErrorState, LoadingState } from "../../shared/PageState";
import { useApiRequest } from "../../../hooks/useApiRequest";
import { asList } from "../../../utils/data";
import { validateArea } from "../../../utils/validation";
import "./AreaDetails.css";

const icons = ["bi-people-fill", "bi-heart-fill", "bi-house-fill", "bi-book-fill", "bi-globe-americas"];
const colors = ["#428bc4", "#0db4a1", "#7a5af8", "#e58f3c", "#d45d79"];
const emptyArea = { name: "", description: "" };

const AreaDetails = () => {
  const [areas, setAreas] = useState([]);
  const pagination = usePagination(areas);
  const [showForm, setShowForm] = useState(false);
  const [editingArea, setEditingArea] = useState(null);
  const [areaToDelete, setAreaToDelete] = useState(null);
  const [values, setValues] = useState(emptyArea);
  const [validationErrors, setValidationErrors] = useState({});
  const { execute, isLoading, error, clearError } = useApiRequest();

  const loadAreas = useCallback(async () => {
    try { setAreas(asList(await execute((signal) => fetch(`${API_URL}/api/areas`, {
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

  useEffect(() => { loadAreas(); }, [loadAreas]);

  const openCreate = () => { setEditingArea(null); setValues(emptyArea); setValidationErrors({}); clearError(); setShowForm(true); };
  const openEdit = (area) => { setEditingArea(area); setValues({ name: area.name || "", description: area.description || "" }); setValidationErrors({}); clearError(); setShowForm(true); };

  const handleNameChange = (event) => {
    setValues((current) => ({ ...current, name: event.target.value }));
  };

  const handleDescriptionChange = (event) => {
    setValues((current) => ({ ...current, description: event.target.value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const nextErrors = validateArea(values); setValidationErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await execute((signal) => editingArea ? fetch(`${API_URL}/api/areas/${encodeURIComponent(editingArea.id)}`, {
        method: "PUT",
        headers: getApiHeaders(),
        body: JSON.stringify(values),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }) : fetch(`${API_URL}/api/areas`, {
        method: "POST",
        headers: getApiHeaders(),
        body: JSON.stringify(values),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setShowForm(false); toast.success(editingArea ? "El área fue actualizada." : "El área fue creada."); await loadAreas();
    } catch (requestError) { if (requestError.name === "AbortError") return; }
  };

  const handleDelete = async () => {
    if (!areaToDelete) return;
    try {
      await execute((signal) => fetch(`${API_URL}/api/areas/${encodeURIComponent(areaToDelete.id)}`, {
        method: "DELETE",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setAreaToDelete(null); toast.success("El área fue dada de baja."); await loadAreas();
    } catch (requestError) { if (requestError.name === "AbortError") return; }
  };

  return (
    <div className="areas-page">
      <div className="container areas-header pt-4">
        <h1 className="areas-title">Áreas</h1>
        <Button className="btn-muni-action" 
                onClick={openCreate}><i className="bi bi-plus-lg me-2" aria-hidden="true" />Nueva área</Button>
      </div>
      <div className="container py-3 areas-slider-container">
        <FeedbackAlert error={!showForm && areas.length > 0 ? error : null} onClose={clearError} />
        {isLoading && areas.length === 0 ? <LoadingState /> : error && areas.length === 0 ? <ErrorState error={error} onRetry={loadAreas} /> : areas.length > 0 ? (
          <div className="areas-grid">
            {pagination.items.map((area, index) => (
              <div key={area.id} className="area-card-wrapper">
                <div className="area-card">
                  <div className="icon-circle" style={{ backgroundColor: colors[(pagination.start + index) % colors.length] }}>
                    <i className={`bi ${icons[(pagination.start + index) % icons.length]}`} aria-hidden="true" />
                  </div>
                  <div className="card-body">
                    <h5 className="card-title">{area.name}</h5>
                    <p className="card-text">{area.description || "Sin descripción."}</p>
                    <div className="card-buttons">
                      <button className="btn-action edit"
                              type="button"
                              onClick={() => openEdit(area)}><i className="bi bi-pencil-square" /> Editar</button>
                      <button className="btn-action delete"
                              type="button"
                              onClick={() => setAreaToDelete(area)}><i className="bi bi-trash" /> Eliminar</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : <div className="areas-empty-state shadow-sm">No hay áreas registradas.</div>}
        <ListPagination {...pagination} />
      </div>

      <Modal show={showForm}
              onHide={() => setShowForm(false)} centered>
        <Form onSubmit={handleSave} noValidate>
          <Modal.Header closeButton>
            <Modal.Title>{editingArea ? "Editar área" : "Nueva área"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <FeedbackAlert error={error} onClose={clearError} />

            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control value={values.name}
                            onChange={handleNameChange}
                            isInvalid={Boolean(validationErrors.name)}
                            disabled={isLoading} />
                <Form.Control.Feedback type="invalid">{validationErrors.name}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group>
              <Form.Label>Descripción</Form.Label>
              <Form.Control className="area-description-input"
                            as="textarea"
                            rows={4}
                            value={values.description}
                            onChange={handleDescriptionChange}
                            disabled={isLoading} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary"
                    onClick={() => setShowForm(false)}
                    disabled={isLoading}>
                      Cancelar
            </Button>
            <Button type="submit"
                    disabled={isLoading}>{isLoading ? "Guardando…" : "Guardar"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
      <ConfirmModal show={Boolean(areaToDelete)}
                    title="Dar de baja el área"
                    message={`¿Confirmás la baja de “${areaToDelete?.name}”?`}
                    confirmLabel="Dar de baja"
                    cancelButtonClass="btn-muni-cancel"
                    confirmButtonClass="btn-muni-danger"
                    isLoading={isLoading}
                    onCancel={() => setAreaToDelete(null)}
                    onConfirm={handleDelete} />
    </div>
  );
};

export default AreaDetails;
