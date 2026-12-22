// src/services/paginacion.ts
import api from './api';

/** Devuelve todos los elementos de un listado, recorriendo las páginas del backend. */
export const obtenerTodos = async <T = any>(
  ruta: string,
  params: Record<string, unknown> = {},
): Promise<T[]> => {
  const elementos: T[] = [];
  let page = 1;
  let hayMas = true;
  while (hayMas) {
    const { data } = await api.get(ruta, { params: { ...params, page } });
    elementos.push(...data.results);
    hayMas = !!data.next;
    page += 1;
  }
  return elementos;
};
