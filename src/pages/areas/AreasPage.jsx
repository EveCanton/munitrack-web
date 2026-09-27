import { useCallback, useEffect, useState } from "react";
import { Button, Card, Form, Modal } from "react-bootstrap";
import ConfirmModal from "../../components/shared/ConfirmModal";
import FeedbackAlert from "../../components/shared/FeedbackAlert";
import PageHeader from "../../components/shared/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../../components/shared/PageState";
import { useApiRequest } from "../../hooks/useApiRequest";
import { areaService } from "../../services/areaService";
import { asList } from "../../utils/data";
import { validateArea } from "../../utils/validation";

const emptyArea = { name: "", description: "" };

const AreasPage = () => {
  const [areas, setAreas] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingArea, setEditingArea] = useState(null);
  const [areaToDelete, setAreaToDelete] = useState(null);
  const [values, setValues] = useState(emptyArea);
  const [validationErrors, setValidationErrors] = useState({});
  const [success, setSuccess] = useState("");
  const { execute, isLoading, error, clearError } = useApiRequest();

  const loadAreas = useCallback(async () => {
    try {
      const response = await execute((signal) => areaService.getAll({ signal }));
      setAreas(asList(response));
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  }, [execute]);

  useEffect(() => { loadAreas(); }, [loadAreas]);

  const openCreate = () => {
    setEditingArea(null); setValues(emptyArea); setValidationErrors({}); clearError(); setShowForm(true);
  };

  const openEdit = (area) => {
    setEditingArea(area); setValues({ name: area.name || "", description: area.description || "" }); setValidationErrors({}); clearError(); setShowForm(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const nextErrors = validateArea(values);
    setValidationErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await execute((signal) => editingArea ? areaService.update(editingArea.id, values, { signal }) : areaService.create(values, { signal }));
      setShowForm(false);
      setSuccess(editingArea ? "El área fue actualizada." : "El área fue creada.");
      await loadAreas();
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  const handleDelete = async () => {
    if (!areaToDelete) return;
    try {
      await execute((signal) => areaService.remove(areaToDelete.id, { signal }));
      setAreaToDelete(null); setSuccess("El área fue dada de baja."); await loadAreas();
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  return (
    <>
      <PageHeader title="Áreas" description="Organizá las áreas municipales disponibles para asignar incidencias." actions={<Button onClick={openCreate}>Nueva área</Button>} />
      <FeedbackAlert error={!showForm ? error : null} success={success} onClose={() => { clearError(); setSuccess(""); }} />
      {isLoading && areas.length === 0 ? <LoadingState /> : error && areas.length === 0 ? <ErrorState error={error} onRetry={loadAreas} /> : areas.length === 0 ? <EmptyState message="No hay áreas registradas." /> : (
        <div className="resource-grid">
          {areas.map((area) => (
            <Card className="content-card" key={area.id}>
              <Card.Body className="d-flex flex-column">
                <h2 className="h5">{area.name}</h2>
                <p className="text-secondary flex-grow-1">{area.description || "Sin descripción."}</p>
                <div className="d-flex gap-2 justify-content-end">
                  <Button variant="outline-secondary" size="sm" onClick={() => openEdit(area)}>Editar</Button>
                  <Button variant="outline-danger" size="sm" onClick={() => setAreaToDelete(area)}>Dar de baja</Button>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}

      <Modal show={showForm} onHide={() => setShowForm(false)} centered>
        <Form onSubmit={handleSave} noValidate>
          <Modal.Header closeButton><Modal.Title>{editingArea ? "Editar área" : "Nueva área"}</Modal.Title></Modal.Header>
          <Modal.Body>
            <FeedbackAlert error={error} onClose={clearError} />
            <Form.Group className="mb-3" controlId="areaName">
              <Form.Label>Nombre</Form.Label>
              <Form.Control value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} isInvalid={Boolean(validationErrors.name)} disabled={isLoading} />
              <Form.Control.Feedback type="invalid">{validationErrors.name}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group controlId="areaDescription">
              <Form.Label>Descripción</Form.Label>
              <Form.Control as="textarea" rows={4} value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} disabled={isLoading} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer><Button variant="outline-secondary" onClick={() => setShowForm(false)} disabled={isLoading}>Cancelar</Button><Button type="submit" disabled={isLoading}>{isLoading ? "Guardando…" : "Guardar"}</Button></Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal show={Boolean(areaToDelete)} title="Dar de baja el área" message={`¿Confirmás la baja de “${areaToDelete?.name}”? No podrá asignarse a nuevas incidencias.`} confirmLabel="Dar de baja" isLoading={isLoading} onCancel={() => setAreaToDelete(null)} onConfirm={handleDelete} />
    </>
  );
};

export default AreasPage;
