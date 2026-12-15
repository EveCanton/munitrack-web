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
import { ROLES, ROLE_LABELS } from "../../constants/roles";
import { useApiRequest } from "../../hooks/useApiRequest";
import { asList, fullName } from "../../utils/data";

const OperatorsPage = () => {
  const [operators, setOperators] = useState([]);
  const [search, setSearch] = useState("");
  const [operatorToDelete, setOperatorToDelete] = useState(null);
  const { execute, isLoading, error, clearError } = useApiRequest();

  const loadOperators = useCallback(async () => {
    try {
      const response = await execute((signal) => fetch(`${API_URL}/api/operators`, {
        method: "GET",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setOperators(asList(response));
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  }, [execute]);

  useEffect(() => { loadOperators(); }, [loadOperators]);

  const filteredOperators = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return operators;
    return operators.filter((operator) =>
      [operator.nLegajo, operator.dni, operator.name, operator.lastName, operator.email]
        .some((value) => String(value ?? "").toLowerCase().includes(query))
    );
  }, [operators, search]);

  const pagination = usePagination(filteredOperators);

  const handleDelete = async () => {
    if (!operatorToDelete || operatorToDelete.role === ROLES.SYS_ADMIN) return;
    try {
      await execute((signal) => fetch(`${API_URL}/api/operators/${encodeURIComponent(operatorToDelete.nLegajo)}`, {
        method: "DELETE",
        headers: getApiHeaders(),
        signal,
      }).then(async (res) => {
        const data = res.status === 204 ? null : await (
          res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
        );
        return checkApiResponse(res, data === "" ? null : data);
      }));
      setOperators((current) => current.filter((item) => item.nLegajo !== operatorToDelete.nLegajo));
      setOperatorToDelete(null);
      toast.success("El operador fue dado de baja correctamente.");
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
      <PageHeader title="Operadores"
                  description="Administrá operadores elite y básicos. La cuenta SysAdmin está protegida."
                  actions={<Button className="btn-muni-action"
                                    as={Link}
                                    to="/operators/new">
                                      <i className="bi bi-plus-lg me-2" aria-hidden="true" />
                                      Nuevo operador
                            </Button>} />
      <FeedbackAlert error={operators.length > 0 ? error : null}
                      onClose={clearError} />
      <Card className="content-card">
        <Card.Body>
          <InputGroup className="mb-3">
            <InputGroup.Text><i className="bi bi-search" /></InputGroup.Text>
            <Form.Control aria-label="Buscar operador"
                          placeholder="Buscar por legajo, DNI, nombre o email"
                          value={search}
                          onChange={handleSearchChange} />
          </InputGroup>
          {isLoading && operators.length === 0 ? <LoadingState /> : error && operators.length === 0 ? <ErrorState error={error} onRetry={loadOperators} /> : filteredOperators.length === 0 ? <EmptyState message="No hay operadores que coincidan con la búsqueda." /> : (
            <div className="table-responsive mobile-records">
              <Table hover className="align-middle">
                <thead>
                  <tr>
                    <th>Legajo</th>
                    <th>Nombre</th>
                    <th>DNI</th>
                    <th>Rol</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.items.map((operator) => {
                    const isProtected = operator.role === ROLES.SYS_ADMIN;
                    return (
                      <tr key={operator.nLegajo}>
                        <td data-label="Legajo">{operator.nLegajo}</td>
                        <td data-label="Nombre">{fullName(operator)}</td>
                        <td data-label="DNI">{operator.dni}</td>
                        <td data-label="Rol">{ROLE_LABELS[operator.role] || operator.role}</td>
                        <td data-label="Acciones" className="table-actions">
                          {isProtected ? <span className="text-secondary small">
                            <i className="bi bi-lock-fill me-1" />Cuenta protegida</span> : <><Button as={Link}
                                                                                                      to={`/operators/${operator.nLegajo}/edit`}
                                                                                                      variant="outline-secondary"
                                                                                                      size="sm">
                                                                                                      Editar
                                                                                                </Button>
                                                                                                <Button variant="outline-danger"
                                                                                                        size="sm"
                                                                                                        onClick={() => setOperatorToDelete(operator)}>
                                                                                                        Dar de baja
                                                                                                </Button></>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </div>
          )}
          <ListPagination {...pagination} />
        </Card.Body>
      </Card>
      <ConfirmModal show={Boolean(operatorToDelete)}
                    title="Dar de baja al operador"
                    message={`¿Confirmás la baja de ${fullName(operatorToDelete)}? No podrá asignarse a nuevas incidencias.`}
                    confirmLabel="Dar de baja"
                    isLoading={isLoading}
                    onCancel={() => setOperatorToDelete(null)}
                    onConfirm={handleDelete} />
    </div>
  );
};

export default OperatorsPage;
