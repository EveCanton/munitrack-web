
import RouterPrincipal from "./routers/RouterPrincipal";
import { AuthProvider } from "./contexts/AuthContext";

const App = () => {
  return (
    <AuthProvider>
      <RouterPrincipal />
    </AuthProvider>
  );
};

export default App;
