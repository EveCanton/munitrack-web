
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import RouterPrincipal from "./routers/RouterPrincipal";
import { AuthProvider } from "./contexts/AuthContext";

const App = () => {
  return (
    <AuthProvider>
      <RouterPrincipal />
      <ToastContainer position="top-right" autoClose={4000} newestOnTop closeOnClick pauseOnHover theme="light" />
    </AuthProvider>
  );
};

export default App;
