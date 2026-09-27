import { useState } from "react";
import { useLocation } from "react-router-dom";
import TopBar from "../topBar/TopBar";
import "./CreateCitizen.css";

const CreateCitizen = ({ currentOperator, onCreateCitizen }) => {
  const location = useLocation();
  const preloadedDni = location.state?.dni || "";
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    dni: preloadedDni,
    correoElectronico: "",
    direccion: "",
    celular: "",
  });

  const handleChange = ({ target }) => {
    setFormData((previousFormData) => ({
      ...previousFormData,
      [target.name]: target.value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const result = onCreateCitizen({
      ...formData,
      nombre: formData.nombre.trim(),
      apellido: formData.apellido.trim(),
      dni: formData.dni.trim(),
      correoElectronico: formData.correoElectronico.trim(),
      direccion: formData.direccion.trim(),
      celular: formData.celular.trim(),
    });

    if (!result.ok) {
      window.alert(result.message);
    }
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

          <h2 className="text-center mb-0 ml-0">Registrar ciudadano</h2>

          <form className="d-flex flex-column align-items-center" onSubmit={handleSubmit}>
            <div className="col-6">
              <label htmlFor="inputNombre" className="form-label">
                Nombre
              </label>
              <input type="text" className="form-control mb-3" id="inputNombre" name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Nombre" required />

              <label htmlFor="inputApellido" className="form-label">
                Apellido
              </label>
              <input type="text" className="form-control mb-3" id="inputApellido" name="apellido" value={formData.apellido} onChange={handleChange} placeholder="Apellido" required />

              <label htmlFor="inputDni" className="form-label">
                DNI
              </label>
              <input type="text" className="form-control mb-3" id="inputDni" name="dni" value={formData.dni} onChange={handleChange} placeholder="DNI" required />

              <label htmlFor="inputMail" className="form-label">
                Mail
              </label>
              <input type="email" className="form-control mb-3" id="inputMail" name="correoElectronico" value={formData.correoElectronico} onChange={handleChange} placeholder="Mail" required />

              <label htmlFor="inputDireccion" className="form-label">
                Dirección
              </label>
              <input type="text" className="form-control mb-3" id="inputDireccion" name="direccion" value={formData.direccion} onChange={handleChange} placeholder="Dirección" required />

              <label htmlFor="inputCelular" className="form-label">
                Celular
              </label>
              <input type="tel" className="form-control mb-4" id="inputCelular" name="celular" value={formData.celular} onChange={handleChange} placeholder="Celular" required />
            </div>

            <button type="submit" className="btn btn-primary col-5" id="button-register">
              Registrar ciudadano
            </button>
          </form>
        </div>
      </div>
    </div>
    </div>
  );
};

export default CreateCitizen;