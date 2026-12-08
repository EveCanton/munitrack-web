
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import RouterPrincipal from "./routes/RouterPrincipal";
import { AuthProvider } from "./services/authContext/AuthContext";

const App = () => {
  return (
    <AuthProvider>
      <RouterPrincipal />
      <ToastContainer position="top-right" autoClose={4000} newestOnTop closeOnClick pauseOnHover theme="light" />
    </AuthProvider>
  );
};

export default App;
