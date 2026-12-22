// src/services/taxis.ts
import { obtenerTodos } from './paginacion';
import type { Taxi } from '../types';

/** Taxis asignados al encargado; el backend también devuelve otros donde registró algo antes. */
export const obtenerTaxisPropios = async (usuarioId?: number): Promise<Taxi[]> =>
  (await obtenerTodos<Taxi>('taxis/')).filter((t) => t.id_encargado_asociado === usuarioId);

export const opcionesDeTaxi = (taxis: Taxi[]) =>
  taxis.map((t) => ({ valor: t.id_taxi, texto: `${t.placa} · ${t.modelo}` }));
