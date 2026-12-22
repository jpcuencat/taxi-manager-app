// src/services/resumen.ts
import api from './api';
import { formatLocalDate } from '../utils/date';

export type Periodo = 'todo' | 'mes' | 'anio';

interface Montos {
  ingresos: string;
  gastos: string;
  mantenimientos: string;
  /** Ingresos - gastos - mantenimientos */
  saldo: string;
}

export interface Resumen extends Montos {
  /** Ya incluidos en los ingresos */
  subsidios: string;
  /** Fondo de todos los encargados: no forma parte del saldo */
  ahorro: string;
  sin_revisar: Montos;
  por_taxi: (Montos & { id_taxi: number; placa: string })[];
  por_revisar: number;
  taxis: number;
  usuarios: number;
}

export const fechasDe = (periodo: Periodo, hoy: Date = new Date()): { desde?: string; hasta?: string } => {
  if (periodo === 'todo') return {};
  const [mesInicio, mesFin] = periodo === 'mes' ? [hoy.getMonth(), hoy.getMonth() + 1] : [0, 12];
  return {
    desde: formatLocalDate(new Date(hoy.getFullYear(), mesInicio, 1)),
    hasta: formatLocalDate(new Date(hoy.getFullYear(), mesFin, 0)),
  };
};

export const obtenerResumen = async (periodo: Periodo) => ({
  ...(await api.get<Resumen>('resumen/', { params: fechasDe(periodo) })).data,
  periodo,
});
