import { Button } from "react-bootstrap";

const ListPagination = ({ page, totalPages, setPage }) => {
  if (totalPages <= 1) return null;
  return (
    <nav className="list-pagination" aria-label="Paginación">
      <Button variant="outline-secondary" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</Button>
      <span aria-live="polite">Página {page} de {totalPages}</span>
      <Button variant="outline-secondary" size="sm" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Siguiente</Button>
    </nav>
  );
};

export default ListPagination;
