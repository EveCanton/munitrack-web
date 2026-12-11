import { useCallback, useEffect, useRef, useState } from "react";

export const useApiRequest = () => {
  const controllerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const cancel = useCallback(() => {
    controllerRef.current?.abort(); //aborta la misión
    controllerRef.current = null; //limpia la referencia
  }, []);

  useEffect(() => cancel, [cancel]);  //solo se ejecuta si cancel cambia

  const execute = useCallback(async (request) => { //ejecuta la petición
    controllerRef.current?.abort(); //aborta una petición anterior
    const controller = new AbortController();
    controllerRef.current = controller; //crea un nuevo controlador y lo guarda en la referencia
    setIsLoading(true); //indica que la petición esta en curso
    setError(null); //limpia cualquier error anterior

    try {
      return await request(controller.signal);
    } catch (requestError) {
      if (requestError.name !== "AbortError") {
        setError(requestError instanceof TypeError
          ? new Error("No se pudo conectar con la API. Verificá que el servidor esté disponible.")
          : requestError);
      }
      throw requestError;
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setIsLoading(false);
      }
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return { execute, cancel, isLoading, error, clearError };
  //Devuelve todo lo necesario para utilizar el hook desde un componente.
};
