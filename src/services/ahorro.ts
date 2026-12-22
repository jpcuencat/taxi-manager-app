// src/services/ahorro.ts
import api from './api';
import { obtenerTodos } from './paginacion';
import { obtenerRegistros } from './verificacion';
import type { Fondo, Registro, Retiro } from '../types';

export type Movimiento =
  | { clase: 'ahorro'; fecha: string; registro: Registro }
  | { clase: 'retiro'; fecha: string; retiro: Retiro };

export const MOTIVOS: Record<Retiro['motivo'], string> = {
  devolucion: 'Devolución al encargado',
  eventualidad: 'Eventualidad',
};

/** Todos los fondos para el administrador; solo el propio para un encargado. */
export const obtenerFondos = async () => (await api.get<Fondo[]>('ahorro/')).data;

export const obtenerFondo = async (encargado: number): Promise<Pick<Fondo, 'disponible' | 'sin_revisar' | 'acumulado'>> =>
  (await obtenerFondos()).find((f) => f.encargado === encargado) ?? { disponible: '0', sin_revisar: '0', acumulado: '0' };

/** Ahorros y retiros de una persona, del más reciente al más antiguo. */
export const obtenerMovimientos = async (encargado: number): Promise<Movimiento[]> => {
  const [registros, retiros] = await Promise.all([
    obtenerRegistros('ingresos-guardia', undefined, { tipo: 'ahorro', encargado }),
    obtenerTodos<Retiro>('retiros-ahorro/', { encargado }),
  ]);
  return [
    ...retiros.map((retiro): Movimiento => ({ clase: 'retiro', fecha: retiro.fecha, retiro })),
    ...registros.map((registro): Movimiento => ({ clase: 'ahorro', fecha: registro.fecha, registro })),
  ].sort((a, b) => b.fecha.localeCompare(a.fecha));
};
