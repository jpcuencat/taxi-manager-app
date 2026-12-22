// src/hooks/useCarga.ts
import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { mensajeDeError } from '../services/errorHandler';

/** Pide datos cada vez que se enfoca la pantalla. `pedir` debe ser estable (useCallback o constante). */
export const useCarga = <T,>(pedir: () => Promise<T>) => {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refrescando, setRefrescando] = useState<boolean>(false);

  const ultima = useRef(0);

  const cargar = useCallback(async () => {
    // Si llega tarde la respuesta de una petición anterior, se descarta
    const turno = ++ultima.current;
    setError(null);
    try {
      const nuevos = await pedir();
      if (turno === ultima.current) setDatos(nuevos);
    } catch (err) {
      if (turno === ultima.current) setError(mensajeDeError(err, 'No se pudieron cargar los datos. Inténtalo de nuevo.'));
    } finally {
      if (turno === ultima.current) setRefrescando(false);
    }
  }, [pedir]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const refrescar = useCallback(() => {
    setRefrescando(true);
    cargar();
  }, [cargar]);

  return { datos, setDatos, error, refrescando, cargar, refrescar };
};
