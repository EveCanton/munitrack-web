import { API_URL, getApiHeaders, checkApiResponse } from "../../../services/apiClient";
import { toast } from "react-toastify";
import { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import FeedbackAlert from "../../shared/FeedbackAlert";
import { useApiRequest } from "../../../hooks/useApiRequest";
import { validateCitizen } from "../../../utils/validation";
import "./CreateCitizen.css";

const CreateCitizen = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "", lastName: "", dni: location.state?.dni || "", email: "", address: "", phone: "",
  });
  const [errors, setErrors] = useState({});
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const { execute, isLoading, error, clearError } = useApiRequest();

  const handleChange = ({ target }) => {
    const value = target.name === "dni" ? target.value.replace(/\D/g, "").slice(0, 8) : target.name === "phone" ? target.value.replace(/\D/g, "") : target.value;
    setFormData((current) => ({ ...current, [target.name]: value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateCitizen(formData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      const response = await execute((signal) => fetch(`${API_URL}/api/citizens`, {
        method: "POST",
        headers: getApiHeaders(),
        body: JSON.stringify({
        ...formData,
        dni: Number(formData.dni),
        name: formData.name.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        phone: formData.phone.trim(),
      }),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setTemporaryPassword(response?.temporaryPassword || "Generada correctamente");
    } catch (requestError) { if (requestError.name === "AbortError") return; }
  };

  const fields = [
    ["name", "Nombre", "text"], ["lastName", "Apellido", "text"], ["dni", "DNI", "text"],
    ["email", "Mail", "email"], ["address", "Dirección", "text"], ["phone", "Celular", "tel"],
  ];

  return (
    <div className="form-screen d-flex">
      <div className="col-4 d-flex flex-column justify-content-center align-items-center text-white bg-fondo p-5"><h2 className="fw-bold">MuniTrack</h2></div>
      <div className="col-8 d-flex align-items-center justify-content-center">
        <div className="p-4 bg-white rounded shadow-lg w-100 form-card">
          <h2 className="text-center mb-3">Registrar ciudadano</h2>
          <FeedbackAlert error={error} onClose={clearError} />
          <form className="d-flex flex-column align-items-center" onSubmit={handleSubmit} noValidate>
            <div className="col-8">
              {fields.map(([name, label, type]) => (
                <div className="mb-3" key={name}>
                  <label htmlFor={`citizen-${name}`} className="form-label">{label}</label>
                  <input id={`citizen-${name}`} type={type} name={name} maxLength={name === "dni" ? 8 : undefined} inputMode={["dni", "phone"].includes(name) ? "numeric" : undefined} className={`form-control ${errors[name] ? "is-invalid" : ""}`} value={formData[name]} onChange={handleChange} disabled={isLoading} />
                  {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
                </div>
              ))}
            </div>
            <div className="d-flex gap-2 col-8">
              <Button variant="secondary" className="btn-muni-cancel flex-grow-1" onClick={() => navigate("/citizens")} disabled={isLoading}>Cancelar</Button>
              <Button type="submit" className="btn-muni-action flex-grow-1" disabled={isLoading}>{isLoading ? "Registrando…" : "Registrar ciudadano"}</Button>
            </div>
          </form>
        </div>
      </div>

      <Modal show={Boolean(temporaryPassword)} backdrop="static" keyboard={false} centered>
        <Modal.Header><Modal.Title>Ciudadano registrado</Modal.Title></Modal.Header>
        <Modal.Body>
          <p>Entregale esta contraseña temporal. Se muestra una sola vez:</p>
          <code className="temporary-password">{temporaryPassword}</code>
        </Modal.Body>
        <Modal.Footer><Button onClick={() => { toast.success("Ciudadano registrado correctamente."); navigate(`/citizens/${formData.dni}`, { replace: true }); }}>Continuar</Button></Modal.Footer>
      </Modal>
    </div>
  );
};

export default CreateCitizen;
