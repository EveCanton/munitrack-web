import { Button, Modal } from "react-bootstrap";

const ConfirmModal = ({
  show,
  title = "Confirmar acción",
  message,
  confirmLabel = "Confirmar",
  isLoading = false,
  onCancel,
  onConfirm,
}) => (
  <Modal show={show} onHide={onCancel} centered>
    <Modal.Header closeButton={!isLoading}>
      <Modal.Title>{title}</Modal.Title>
    </Modal.Header>
    <Modal.Body>{message}</Modal.Body>
    <Modal.Footer>
      <Button variant="outline-secondary" onClick={onCancel} disabled={isLoading}>
        Cancelar
      </Button>
      <Button variant="danger" onClick={onConfirm} disabled={isLoading}>
        {isLoading ? "Procesando…" : confirmLabel}
      </Button>
    </Modal.Footer>
  </Modal>
);

export default ConfirmModal;
