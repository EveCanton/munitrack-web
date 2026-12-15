import { API_URL, getApiHeaders, checkApiResponse } from "../../../services/apiClient";
import { toast } from "react-toastify";
import { useState } from "react";
import { Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import FeedbackAlert from "../../shared/FeedbackAlert";
import { ROLE_LABELS, ROLES } from "../../../constants/roles";
import { useApiRequest } from "../../../hooks/useApiRequest";
import { validateOperator } from "../../../utils/validation";
import "./CreateOperator.css";

const CreateOperator = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "", lastName: "", dni: "", nLegajo: "", email: "", phone: "", role: "", password: "",
  });
  const [errors, setErrors] = useState({});
  const { execute, isLoading, error, clearError } = useApiRequest();

  const handleChange = ({ target }) => {
    const value = ["dni", "nLegajo", "phone"].includes(target.name) ? target.value.replace(/\D/g, "") : target.value;
    setFormData((current) => ({ ...current, [target.name]: value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateOperator(formData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await execute((signal) => fetch(`${API_URL}/api/operators`, {
        method: "POST",
        headers: getApiHeaders(),
        body: JSON.stringify({
        ...formData,
        dni: Number(formData.dni),
        nLegajo: Number(formData.nLegajo),
        name: formData.name.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      }),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      toast.success("Operador registrado correctamente.");
      navigate("/operators", { replace: true });
    } catch (requestError) { if (requestError.name === "AbortError") return; }
  };

  const fields = [
    ["name", "Nombre", "text"], ["lastName", "Apellido", "text"], ["dni", "DNI", "text"],
    ["nLegajo", "N° de Legajo", "text"], ["email", "Mail", "email"], ["phone", "Celular", "tel"],
    ["password", "Contraseña", "password"],
  ];

  return (
    <div className="form-screen d-flex">
      <div className="col-4 d-flex flex-column justify-content-center align-items-center text-white bg-fondo p-5">
        <h2 className="fw-bold">MuniTrack</h2>
      </div>
      <div className="col-8 d-flex align-items-center justify-content-center">
        <div className="p-4 bg-white rounded shadow-lg w-100 form-card">
          <h2 className="text-center mb-3">Registrar Operador</h2>

          <FeedbackAlert error={error} onClose={clearError} />

          <form className="d-flex flex-column align-items-center"
                onSubmit={handleSubmit}
                noValidate>
            <div className="col-8">
              {fields.map(([name, label, type]) => (
                <div className="mb-2" key={name}>
                  <label htmlFor={`operator-${name}`} className="form-label">{label}</label>
                  <input id={`operator-${name}`}
                          type={type}
                          inputMode={name === "phone" ? "numeric" : undefined}
                          name={name}
                          className={`form-control ${errors[name] ? "is-invalid" : ""}`}
                          value={formData[name]}
                          onChange={handleChange}
                          disabled={isLoading} />
                  {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
                </div>
              ))}
              <div className="mb-3">
                <label htmlFor="operator-role" className="form-label">Cargo</label>
                <select id="operator-role"
                        className={`form-select ${errors.role ? "is-invalid" : ""}`}
                        name="role" value={formData.role}
                        onChange={handleChange}
                        disabled={isLoading}>
                  <option value="">Seleccione un cargo</option>
                  <option value={ROLES.OPERATOR_BASIC}>{ROLE_LABELS[ROLES.OPERATOR_BASIC]}</option>
                  <option value={ROLES.OPERATOR_ELITE}>{ROLE_LABELS[ROLES.OPERATOR_ELITE]}</option>
                </select>
                {errors.role && <div className="invalid-feedback">{errors.role}</div>}
              </div>
            </div>
            <div className="d-flex gap-2 col-8">
              <Button variant="secondary"
                      className="btn-muni-cancel flex-grow-1"
                      onClick={() => navigate("/operators")}
                      disabled={isLoading}>Cancelar</Button>
              <Button type="submit"
                      className="btn-muni-action flex-grow-1"
                      disabled={isLoading}>{isLoading ? "Registrando…" : "Registrar operador"
              }</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateOperator;
