import React from "react";
import { Modal, Button } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";

const UserNotFound = ({ show = true }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchedDni = location.state?.dni || "";

  const handleClose = () => {
    navigate("/CitizenSearch");
  };

  const handleCreateCitizen = () => {
    navigate("/citizens/new", { state: { dni: searchedDni } });
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton className="text-white">
        <Modal.Title>Ciudadano no encontrado</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>
          Parece que el ciudadano que buscas no existe en nuestros registros.
          Puedes ingresarlo para añadirlo al sistema.
        </p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Cerrar
        </Button>
        <Button variant="success" onClick={handleCreateCitizen}>
          Ingresar nuevo ciudadano
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default UserNotFound;
