import { useCallback, useEffect, useRef, useState } from "react";

export const useApiRequest = () => {
  const controllerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  }, []);

  useEffect(() => cancel, [cancel]);

  const execute = useCallback(async (request) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setIsLoading(true);
    setError(null);

    try {
      return await request(controller.signal);
    } catch (requestError) {
      if (requestError.name !== "AbortError") {
        setError(requestError);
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
};
