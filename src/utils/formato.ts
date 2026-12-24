// src/utils/formato.ts
import { formatLocalDate, parseLocalDate } from './date';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const conMiles = (entero: string) => entero.replace(/\B(?=(\d{3})+$)/g, '.');

/** "1234.5" -> "$1.234,50" */
export const formatMonto = (valor: string | number): string => {
  const numero = Number(valor);
  const [entero, decimales] = Math.abs(numero).toFixed(2).split('.');
  return `${numero < 0 ? '-' : ''}$${conMiles(entero)},${decimales}`;
};

/** "85000.00" -> "85.000 km" */
export const formatKm = (valor: string | number): string => `${conMiles(String(Math.round(Number(valor))))} km`;

/** "2026-12-22" -> "Hoy", "Ayer" o "22 dic 2026" */
export const formatFecha = (fecha: string, hoy: Date = new Date()): string => {
  const ayer = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 1);
  if (fecha === formatLocalDate(hoy)) return 'Hoy';
  if (fecha === formatLocalDate(ayer)) return 'Ayer';
  const d = parseLocalDate(fecha);
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
};
