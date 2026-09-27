import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Card, Form, InputGroup, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import ConfirmModal from "../../components/shared/ConfirmModal";
import FeedbackAlert from "../../components/shared/FeedbackAlert";
import PageHeader from "../../components/shared/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../../components/shared/PageState";
import { useApiRequest } from "../../hooks/useApiRequest";
import { citizenService } from "../../services/citizenService";
import { asList, fullName } from "../../utils/data";

const CitizensPage = () => {
  const [citizens, setCitizens] = useState([]);
  const [search, setSearch] = useState("");
  const [citizenToDelete, setCitizenToDelete] = useState(null);
  const [success, setSuccess] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const { execute, isLoading, error, clearError } = useApiRequest();

  const loadCitizens = useCallback(async () => {
    try {
      const response = await execute((signal) => citizenService.getAll({ signal }));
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

  const handleDelete = async () => {
    if (!citizenToDelete) return;
    try {
      await execute((signal) => citizenService.remove(citizenToDelete.dni, { signal }));
      setCitizens((current) => current.filter((item) => item.dni !== citizenToDelete.dni));
      setCitizenToDelete(null);
      setSuccess("El ciudadano fue dado de baja correctamente.");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  const handleResetPassword = async (dni) => {
    setTemporaryPassword("");
    setSuccess("");
    try {
      const response = await execute((signal) => citizenService.resetPassword(dni, { signal }));
      setTemporaryPassword(response?.temporaryPassword || response?.password || "Generada correctamente");
      setSuccess("Contraseña temporal generada. Se mostrará una única vez.");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
    }
  };

  return (
    <>
      <PageHeader
        title="Ciudadanos"
        description="Administrá las personas registradas y sus credenciales de acceso."
        actions={<Button as={Link} to="/citizens/new">Nuevo ciudadano</Button>}
      />
      <FeedbackAlert error={error} success={success} onClose={() => { clearError(); setSuccess(""); }} />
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
              onChange={(event) => setSearch(event.target.value)}
            />
          </InputGroup>

          {isLoading && citizens.length === 0 ? (
            <LoadingState />
          ) : error && citizens.length === 0 ? (
            <ErrorState error={error} onRetry={loadCitizens} />
          ) : filteredCitizens.length === 0 ? (
            <EmptyState message="No hay ciudadanos que coincidan con la búsqueda." />
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle">
                <thead><tr><th>DNI</th><th>Nombre</th><th>Email</th><th>Teléfono</th><th className="text-end">Acciones</th></tr></thead>
                <tbody>
                  {filteredCitizens.map((citizen) => (
                    <tr key={citizen.dni}>
                      <td>{citizen.dni}</td>
                      <td>{fullName(citizen)}</td>
                      <td>{citizen.email}</td>
                      <td>{citizen.phone}</td>
                      <td className="table-actions">
                        <Button as={Link} to={`/citizens/${citizen.dni}`} variant="outline-primary" size="sm">Ver</Button>
                        <Button as={Link} to={`/citizens/${citizen.dni}/edit`} variant="outline-secondary" size="sm">Editar</Button>
                        <Button variant="outline-warning" size="sm" onClick={() => handleResetPassword(citizen.dni)}>Restablecer clave</Button>
                        <Button variant="outline-danger" size="sm" onClick={() => setCitizenToDelete(citizen)}>Dar de baja</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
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
    </>
  );
};

export default CitizensPage;
