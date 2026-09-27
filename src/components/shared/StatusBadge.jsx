import { Badge } from "react-bootstrap";

const STATUS = {
  Started: { label: "Iniciada", bg: "warning" },
  InProgress: { label: "En proceso", bg: "primary" },
  Done: { label: "Finalizada", bg: "success" },
  Cancelled: { label: "Cancelada", bg: "secondary" },
};

const StatusBadge = ({ status }) => {
  const current = STATUS[status] || { label: status || "Sin estado", bg: "secondary" };
  return <Badge bg={current.bg}>{current.label}</Badge>;
};

export default StatusBadge;
