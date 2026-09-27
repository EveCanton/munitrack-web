import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CreateOperator.css";
import TopBar from "../topBar/TopBar.jsx";

const CreateOperator = ({ currentOperator, onCreateOperator }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    dni: "",
    nLegajo: "",
    correoElectronico: "",
    celular: "",
    cargo: "",
    password: "",
  });

  const handleChange = ({ target }) => {
    setFormData((previousFormData) => ({
      ...previousFormData,
      [target.name]: target.value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const result = onCreateOperator({
      ...formData,
      nombre: formData.nombre.trim(),
      apellido: formData.apellido.trim(),
      dni: formData.dni.trim(),
      nLegajo: formData.nLegajo.trim(),
      correoElectronico: formData.correoElectronico.trim(),
      celular: formData.celular.trim(),
      cargo: formData.cargo.trim(),
      password: formData.password.trim(),
    });

    if (!result.ok) {
      window.alert(result.message);
      return;
    }

    window.alert("Operador registrado correctamente. Ya puede iniciar sesión.");
    navigate("/login");
  };

  return (
    <div>
    <TopBar currentOperator={currentOperator} />
    <div className="form-screen d-flex">
      <div className="col-4 d-flex flex-column justify-content-center align-items-center text-white bg-fondo p-5">
        <h2 className="fw-bold">MuniTrack</h2>
      </div>
      <div className="col-8 d-flex align-items-center justify-content-center">
        <div className="p-4 bg-white rounded shadow-lg w-100 form-card">
          <h2 className="text-center mb-0 ml-0">Registrar Operador</h2>
          <form className="d-flex flex-column align-items-center" onSubmit={handleSubmit}>
            <div className="col-6">
              <label htmlFor="inputNombre" className="form-label">
                Nombre
              </label>
              <input type="text" className="form-control mb-1" id="inputNombre" name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Nombre" required />

              <label htmlFor="inputApellido" className="form-label">
                Apellido
              </label>
              <input type="text" className="form-control mb-1" id="inputApellido" name="apellido" value={formData.apellido} onChange={handleChange} placeholder="Apellido" required />

              <label htmlFor="inputDni" className="form-label">
                DNI
              </label>
              <input type="text" className="form-control mb-1" id="inputDni" name="dni" value={formData.dni} onChange={handleChange} placeholder="DNI" required />

              <label htmlFor="inputNDeLegajo" className="form-label">
                N° de Legajo
              </label>
              <input type="text" className="form-control mb-1" id="inputNDeLegajo" name="nLegajo" value={formData.nLegajo} onChange={handleChange} placeholder="N° de Legajo" required />

              <label htmlFor="inputMail" className="form-label">
                Mail
              </label>
              <input type="email" className="form-control mb-1" id="inputMail" name="correoElectronico" value={formData.correoElectronico} onChange={handleChange} placeholder="Mail" required />

              <label htmlFor="inputCelular" className="form-label">
                Celular
              </label>
              <input type="tel" className="form-control mb-1" id="inputCelular" name="celular" value={formData.celular} onChange={handleChange} placeholder="Celular" required />

              <label htmlFor="inputPassword" className="form-label">
                Contraseña
              </label>
              <input type="password" className="form-control mb-1" id="inputPassword" name="password" value={formData.password} onChange={handleChange} placeholder="Contraseña" required />

              <label htmlFor="inputCargo" className="form-label">
                  Cargo
                </label>
                <select id="inputCargo" className="form-select" name="cargo" value={formData.cargo} onChange={handleChange} required>
                  <option value="" disabled>
                    Seleccione un cargo
                  </option>
                  <option value="Operador">Operador</option>
                  <option value="Supervisor">Supervisor</option>
                  <option value="Administrador">Administrador</option>
                </select>
            
            </div>
            <button type="submit" className="btn btn-primary col-5 mt-4" id="button-register">
              Registrar Operador
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>

  );
};

export default CreateOperator;
