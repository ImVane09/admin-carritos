import { useEffect, useState } from "react";

const DEFAULT_DEBOUNCE_DELAY_MS = 500;

/**
 * Hook reutilizable para retrasar la actualización de un valor hasta que transcurra el tiempo configurado.
 * Optimiza el rendimiento evitando solicitudes API excesivas durante la escritura en campos de búsqueda.
 */
export function useDebounce(sourceValue, delayMilliseconds = DEFAULT_DEBOUNCE_DELAY_MS) {
  const [debouncedValue, setDebouncedValue] = useState(sourceValue);

  useEffect(() => {
    const timeoutIdentifier = setTimeout(() => {
      setDebouncedValue(sourceValue);
    }, delayMilliseconds);

    return () => {
      clearTimeout(timeoutIdentifier);
    };
  }, [sourceValue, delayMilliseconds]);

  return debouncedValue;
}

export default useDebounce;
