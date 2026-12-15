import { API_URL, getApiHeaders, checkApiResponse } from "../../../services/apiClient";
import { toast } from "react-toastify";
import { useState } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import FeedbackAlert from "../../shared/FeedbackAlert";
import { useApiRequest } from "../../../hooks/useApiRequest";
import { validateCitizen } from "../../../utils/validation";
import "./CitizenProfile.css";

const CitizenProfile = ({ citizen, onUpdated }) => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(citizen);
  const [errors, setErrors] = useState({});
  const { execute, isLoading, error, clearError } = useApiRequest();

  const handleShow = () => { setFormData(citizen); setErrors({}); clearError(); setShowModal(true); };
  const handleSave = async () => {
    const nextErrors = validateCitizen(formData); setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      const updated = await execute((signal) => fetch(`${API_URL}/api/citizens/${encodeURIComponent(citizen.dni)}`, {
        method: "PUT",
        headers: getApiHeaders(),
        body: JSON.stringify({ ...formData, dni: Number(citizen.dni) }),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      onUpdated(updated); toast.success("Los datos del ciudadano fueron actualizados."); setShowModal(false);
    } catch (requestError) { if (requestError.name === "AbortError") return; }
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  return (
    <div className="container mt-2">
      <FeedbackAlert error={!showModal ? error : null} onClose={clearError} />
      <div className="card shadow-sm rounded bg-white p-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Datos del Ciudadano</h5>
          <button className="btn btn-light btn-sm border" onClick={handleShow}><i
                  className="bi bi-pencil-fill" />
                  Editar Datos
          </button>
        </div>
        <div className="citizen-grid">
          <div className="left-col">
            <div className="field"><strong>Nombre</strong><div>{citizen.name}</div></div>
            <div className="field"><strong>Apellido</strong><div>{citizen.lastName}</div></div>
            <div className="field"><strong>DNI</strong><div>{citizen.dni}</div></div>
          </div>
          <div className="right-col">
            <div className="field"><strong>Correo Electrónico</strong><div>{citizen.email}</div></div>
            <div className="field"><strong>Celular</strong><div>{citizen.phone}</div></div>
            <div className="field"><strong>Dirección</strong><div>{citizen.address}</div></div>
          </div>
        </div>
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered dialogClassName="custom-modal">
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">Editar Datos del Ciudadano</Modal.Title>
        </Modal.Header>
        
        <Modal.Body className="modal-body-degrade">
          <FeedbackAlert error={error}
                          onClose={clearError} />
          <Form noValidate>
            {[["name", "Nombre", "text"],
              ["lastName", "Apellido", "text"],
              ["email", "Correo Electrónico", "email"],
              ["phone", "Celular", "text"],
              ["address", "Dirección", "text"]].map(([name, label, type]) => (
              <Form.Group className="mb-3" key={name}>
                <Form.Label>{label}</Form.Label>
                <Form.Control type={type}
                              name={name}
                              value={formData[name] || ""}
                              onChange={handleFieldChange}
                              isInvalid={Boolean(errors[name])}
                              disabled={isLoading} />
                <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
              </Form.Group>
            ))}
            <Form.Group>
              <Form.Label>DNI</Form.Label>
              <Form.Control value={citizen.dni} disabled />
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer className="border-0">
          <Button variant="secondary"
                  onClick={() => setShowModal(false)}
                  disabled={isLoading}>Cancelar
          </Button>
          <Button id="butonModal"
                  onClick={handleSave}
                  disabled={isLoading}>{isLoading ? "Guardando…" : "Guardar"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default CitizenProfile;
