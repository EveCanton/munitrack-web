import { Button, Container, Nav, Navbar } from "react-bootstrap";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { OPERATOR_MANAGER_ROLES, ROLES, ROLE_LABELS } from "../../constants/roles";
import { useAuth } from "../../services/authContext/useAuth";
import "./AppLayout.css";

const AppLayout = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const isCitizen = role === ROLES.CITIZEN;
  const canManageOperators = OPERATOR_MANAGER_ROLES.includes(role);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <Navbar expand="lg" className="app-navbar" variant="dark">
        <Container>
          <Navbar.Brand as={NavLink} to={isCitizen ? "/my-incidents" : "/dashboard"}>
            MuniTrack
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="munitrack-navigation" />
          <Navbar.Collapse id="munitrack-navigation">
            <Nav className="me-auto">
              {isCitizen ? (
                <>
                  <Nav.Link as={NavLink} to="/my-incidents">Mis incidencias</Nav.Link>
                  <Nav.Link as={NavLink} to="/profile">Mi perfil</Nav.Link>
                </>
              ) : (
                <>
                  <Nav.Link as={NavLink} to="/dashboard">Dashboard</Nav.Link>
                  <Nav.Link as={NavLink} to="/citizens">Ciudadanos</Nav.Link>
                  <Nav.Link as={NavLink} to="/areas">Áreas</Nav.Link>
                  <Nav.Link as={NavLink} to="/incidents">Incidencias</Nav.Link>
                  {canManageOperators && (
                    <Nav.Link as={NavLink} to="/operators">Operadores</Nav.Link>
                  )}
                </>
              )}
            </Nav>
            <div className="app-user">
              <div>
                <strong>{user?.displayName}</strong>
                <small>{ROLE_LABELS[role] || role}</small>
              </div>
              <Button variant="outline-light" size="sm" onClick={handleLogout}>
                Cerrar sesión
              </Button>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <main className="app-main">
        <Container>
          <Outlet />
        </Container>
      </main>
    </div>
  );
};

export default AppLayout;
