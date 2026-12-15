import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { OPERATOR_MANAGER_ROLES, ROLES, ROLE_LABELS } from "../../../constants/roles";
import { useAuth } from "../../../services/authContext/useAuth";
import "./TopBar.css";

const TopBar = () => {
  const { user, role, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const isCitizen = role === ROLES.CITIZEN;
  const canManageOperators = OPERATOR_MANAGER_ROLES.includes(role);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const goTo = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const handleLogOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="legacy-app-shell">
      <nav className={`navbar navbar-dark${menuOpen ? " menu-open" : ""}`} id="navbar">
        <div className="container legacy-nav-container">
          <button type="button"
                  className="navbar-brand mb-0 h1 border-0 bg-transparent text-white"
                  onClick={() => goTo(isCitizen ? "/my-incidents" : "/dashboard")}>

            <img src="/munitrack-icon.svg" alt="" aria-hidden="true" className="legacy-brand-icon" />
            <span>MuniTrack</span>
          </button>
          <button type="button"
                  className="navbar-toggler legacy-nav-toggle"
                  aria-controls="legacy-navigation"
                  aria-expanded={menuOpen}
                  aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
                  onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <span className="legacy-menu-close" aria-hidden="true">×</span> : <span className="navbar-toggler-icon" />}
          </button>
          <div id="legacy-navigation" className={`legacy-navigation${menuOpen ? " is-open" : ""}`}>
            <div className="legacy-nav-links">
              {isCitizen ? (
                <>
                  <NavLink className="nav-btn" to="/profile" onClick={() => setMenuOpen(false)}>Mi perfil</NavLink>
                  <NavLink className="nav-btn" to="/my-incidents" onClick={() => setMenuOpen(false)}>Mis incidencias</NavLink>
                </>
              ) : (
                <>
              <NavLink className="nav-btn" to="/dashboard" onClick={() => setMenuOpen(false)}>Home</NavLink>
              <NavLink className="nav-btn" to="/citizens" onClick={() => setMenuOpen(false)}>Ciudadanos</NavLink>
              <NavLink className="nav-btn" to="/areas" onClick={() => setMenuOpen(false)}>Áreas</NavLink>
              <NavLink className="nav-btn" to="/incidents" onClick={() => setMenuOpen(false)}>Incidencias</NavLink>
              {canManageOperators && <NavLink className="nav-btn" to="/operators" onClick={() => setMenuOpen(false)}>Operadores</NavLink>}
                </>
              )}
            </div>
            <div className="legacy-nav-user">
              <div className="legacy-user-name">
                <div className="fw-bold text-white">{user?.displayName || "Usuario MuniTrack"}</div>
                <div className="small text-white">{ROLE_LABELS[role] || role}</div>
              </div>
              <i className="bi bi-person-circle fs-3 text-white" aria-hidden="true" />
              <button type="button"
                      className="logout-button"
                      onClick={handleLogOut}
                      aria-label="Cerrar sesión"
                      title="Cerrar sesión">
                <i className="bi bi-box-arrow-right fs-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="legacy-app-main">{isCitizen ? <div className="container py-4"><Outlet /></div> : <Outlet />}</main>
    </div>
  );
};

export default TopBar;
