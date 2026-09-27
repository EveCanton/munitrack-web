import { Alert, Button, Spinner } from "react-bootstrap";

export const LoadingState = ({ message = "Cargando información…" }) => (
  <div className="page-state" role="status" aria-live="polite">
    <Spinner animation="border" size="sm" />
    <span>{message}</span>
  </div>
);

export const EmptyState = ({ message }) => (
  <div className="empty-state">{message}</div>
);

export const ErrorState = ({ error, onRetry }) => (
  <Alert variant="danger">
    <p className="mb-2">{error?.message || "No se pudo cargar la información."}</p>
    {onRetry && (
      <Button variant="outline-danger" size="sm" onClick={onRetry}>
        Reintentar
      </Button>
    )}
  </Alert>
);
