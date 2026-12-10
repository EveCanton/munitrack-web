import { Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../login/Login.css";

const ForgotPassword = () => {
  const navigate = useNavigate();

  return (
    <div className="login template d-flex justify-content-center align-items-center vh-100 bg-violet"
      id="login-page">
      <div className="form_container p-5 rounded bg-white text-center">
        <h3>¿Olvidaste tu contraseña?</h3>
        <p className="mt-3">
          Contactá a la administración municipal para solicitar ayuda con tu acceso.
        </p>
        <Button className="btn-muni-action mt-3"
                onClick={() => navigate("/login")}>
          Volver al inicio de sesión
        </Button>
      </div>
    </div>
  );
};

export default ForgotPassword;
