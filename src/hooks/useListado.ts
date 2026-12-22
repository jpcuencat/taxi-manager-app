// src/hooks/useListado.ts
import { useCallback, useEffect, useState } from 'react';
import { obtenerTodos } from '../services/paginacion';
import { mensajeDeError } from '../services/errorHandler';

/** Carga un listado completo al enfocar la pantalla, con recarga y manejo de sesión caducada. */
export const useListado = <T,>(navigation: any, ruta: string) => {
  const [datos, setDatos] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refrescando, setRefrescando] = useState<boolean>(false);

  const cargar = useCallback(async () => {
    setError(null);
    try {
      setDatos(await obtenerTodos<T>(ruta));
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        return;
      }
      setError(mensajeDeError(err, 'No se pudieron cargar los datos. Inténtalo de nuevo.'));
    } finally {
      setRefrescando(false);
    }
  }, [navigation, ruta]);

  useEffect(() => navigation.addListener('focus', cargar), [navigation, cargar]);

  const refrescar = useCallback(() => {
    setRefrescando(true);
    cargar();
  }, [cargar]);

  return { datos, error, refrescando, cargar, refrescar };
};
