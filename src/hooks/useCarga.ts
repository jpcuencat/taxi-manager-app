// src/hooks/useCarga.ts
import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { mensajeDeError } from '../services/errorHandler';

/** Pide datos cada vez que se enfoca la pantalla. `pedir` debe ser estable (useCallback o constante). */
export const useCarga = <T,>(pedir: () => Promise<T>) => {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refrescando, setRefrescando] = useState<boolean>(false);

  const cargar = useCallback(async () => {
    setError(null);
    try {
      setDatos(await pedir());
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudieron cargar los datos. Inténtalo de nuevo.'));
    } finally {
      setRefrescando(false);
    }
  }, [pedir]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const refrescar = useCallback(() => {
    setRefrescando(true);
    cargar();
  }, [cargar]);

  return { datos, setDatos, error, refrescando, cargar, refrescar };
};
