import { useContext } from "react";
import { AuthContext } from "./AuthSessionContext";

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider.");
  }
  return context;
};

// busca el valor que está proporcionando el AuthContext.Provider más cercano en la jerarquía de componentes.
// el componente tiene que estar dentro de provider
// devuelve toda la info del contexto