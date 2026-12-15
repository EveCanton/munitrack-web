import { API_URL, getApiHeaders, checkApiResponse } from "../../services/apiClient";
import { toast } from "react-toastify";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Card, Form, InputGroup, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import ConfirmModal from "../../components/shared/ConfirmModal";
import FeedbackAlert from "../../components/shared/FeedbackAlert";
import PageHeader from "../../components/shared/PageHeader";
import ListPagination from "../../components/shared/ListPagination";
import { usePagination } from "../../hooks/usePagination";
import { EmptyState, ErrorState, LoadingState } from "../../components/shared/PageState";
import { useApiRequest } from "../../hooks/useApiRequest";
import { asList, fullName } from "../../utils/data";

const CitizensPage = () => {
  const [citizens, setCitizens] = useState([]);
  const [search, setSearch] = useState("");
  const [citizenToDelete, setCitizenToDelete] = useState(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const { execute, isLoading, error, clearError } = useApiRequest();

  const loadCitizens = useCallback(async () => {
    try {
      const response = await execute((signal) => fetch(`${API_URL}/api/citizens`, {
        method: "GET",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setCitizens(asList(response));
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  }, [execute]);

  useEffect(() => {
    loadCitizens();
  }, [loadCitizens]);

  const filteredCitizens = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return citizens;
    return citizens.filter((citizen) =>
      [citizen.dni, citizen.name, citizen.lastName, citizen.email]
        .some((value) => String(value ?? "").toLowerCase().includes(query))
    );
  }, [citizens, search]);

  const pagination = usePagination(filteredCitizens);

  const handleDelete = async () => {
    if (!citizenToDelete) return;
    try {
      await execute((signal) => fetch(`${API_URL}/api/citizens/${encodeURIComponent(citizenToDelete.dni)}`, {
        method: "DELETE",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setCitizens((current) => current.filter((item) => item.dni !== citizenToDelete.dni));
      setCitizenToDelete(null);
      toast.success("El ciudadano fue dado de baja correctamente.");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  const handleResetPassword = async (dni) => {
    setTemporaryPassword("");
    try {
      const response = await execute((signal) => fetch(`${API_URL}/api/citizens/${encodeURIComponent(dni)}/reset-password`, {
        method: "POST",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setTemporaryPassword(response?.temporaryPassword || response?.password || "Generada correctamente");
      toast.success("Contraseña temporal generada correctamente.");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    pagination.setPage(1);
  };

  return (
    <div className="container py-4">
      <PageHeader
        title="Ciudadanos"
        description="Administrá las personas registradas y sus credenciales de acceso."
        actions={<Button className="btn-muni-action"
                          as={Link}
                          to="/citizens/new"><i className="bi bi-plus-lg me-2" aria-hidden="true" />
                          Nuevo ciudadano
                  </Button>}
      />
      <FeedbackAlert error={citizens.length > 0 ? error : null} onClose={clearError} />
      {temporaryPassword && (
        <Card className="mb-3 border-success">
          <Card.Body>
            <strong>Contraseña temporal:</strong> <code>{temporaryPassword}</code>
          </Card.Body>
        </Card>
      )}
      <Card className="content-card">
        <Card.Body>
          <InputGroup className="mb-3">
            <InputGroup.Text><i className="bi bi-search" /></InputGroup.Text>
            <Form.Control
              aria-label="Buscar ciudadano"
              placeholder="Buscar por DNI, nombre o email"
              value={search}
              onChange={handleSearchChange}
            />
          </InputGroup>

          {isLoading && citizens.length === 0 ? (
            <LoadingState />
          ) : error && citizens.length === 0 ? (
            <ErrorState error={error} onRetry={loadCitizens} />
          ) : filteredCitizens.length === 0 ? (
            <EmptyState message="No hay ciudadanos que coincidan con la búsqueda." />
          ) : (
            <div className="table-responsive mobile-records">
              <Table hover className="align-middle">
                <thead>
                  <tr>
                    <th>DNI</th>
                    <th>Nombre</th
                    ><th>Email</th>
                    <th>Teléfono</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.items.map((citizen) => (
                    <tr key={citizen.dni}>
                      <td data-label="DNI">{citizen.dni}</td>
                      <td data-label="Nombre">{fullName(citizen)}</td>
                      <td data-label="Email">{citizen.email}</td>
                      <td data-label="Teléfono">{citizen.phone}</td>
                      <td data-label="Acciones" className="table-actions">
                        <Button as={Link}
                                to={`/citizens/${citizen.dni}`}
                                variant="outline-primary"
                                size="sm">
                                  Ver
                        </Button>
                        <Button variant="outline-warning"
                                size="sm"
                                onClick={() => handleResetPassword(citizen.dni)}>
                                  Restablecer clave
                        </Button>
                        <Button variant="outline-danger"
                                size="sm"
                                onClick={() => setCitizenToDelete(citizen)}>
                                  Dar de baja
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
          <ListPagination {...pagination} />
        </Card.Body>
      </Card>
      <ConfirmModal
        show={Boolean(citizenToDelete)}
        title="Dar de baja al ciudadano"
        message={`¿Confirmás la baja de ${fullName(citizenToDelete)}? Sus incidencias históricas se conservarán.`}
        confirmLabel="Dar de baja"
        isLoading={isLoading}
        onCancel={() => setCitizenToDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default CitizensPage;
