// src/services/verificacion.ts
// Consulta de ingresos, gastos y mantenimientos con una forma común, y su verificación
import api from './api';
import { obtenerTodos } from './paginacion';
import type { Estado, Gasto, IngresoGuardia, Mantenimiento, Registro, TipoIngreso, TipoRegistro } from '../types';

const comun = (r: IngresoGuardia | Gasto | Mantenimiento) => ({
  taxiId: r.id_taxi,
  encargado: r.encargado_nombre || 'Sin encargado',
  encargadoId: r.id_encargado_registro,
  estado: r.estado_verificacion,
  motivo: r.comentarios_verificacion || null,
  version: r.fecha_ultima_actualizacion,
  original: r,
});

const TITULO_INGRESO: Record<TipoIngreso, string> = {
  guardia: 'Ingreso de guardia',
  ahorro: 'Ahorro',
  subsidio: 'Subsidio de la cooperativa',
};

const normalizar: Record<TipoRegistro, (r: any) => Registro> = {
  'ingresos-guardia': (r: IngresoGuardia) => ({
    ...comun(r),
    tipo: 'ingresos-guardia',
    id: r.id_ingreso_guardia,
    titulo: TITULO_INGRESO[r.tipo] ?? TITULO_INGRESO.guardia,
    placa: r.taxi_placa,
    monto: r.monto,
    fecha: r.fecha_pago,
    detalle: r.cooperativa_nombre || null,
    facturaUrl: null,
  }),
  gastos: (r: Gasto) => ({
    ...comun(r),
    tipo: 'gastos',
    id: r.id_gasto,
    titulo: r.concepto_nombre || 'Sin concepto',
    placa: r.id_taxi_placa,
    monto: r.monto,
    fecha: r.fecha_gasto,
    detalle: r.descripcion || null,
    facturaUrl: r.url_factura_adjunta || null,
  }),
  mantenimientos: (r: Mantenimiento) => ({
    ...comun(r),
    tipo: 'mantenimientos',
    id: r.id_mantenimiento,
    titulo: r.tipo_mantenimiento_nombre || 'Mantenimiento',
    placa: r.taxi_placa,
    monto: r.costo_servicio,
    fecha: r.fecha_servicio,
    detalle: [r.proveedor_taller, r.observaciones].filter(Boolean).join(' · ') || null,
    facturaUrl: r.url_factura_adjunta || null,
  }),
};

export type RegistrosPorTipo = Record<TipoRegistro, Registro[]>;

export const obtenerRegistros = async (
  tipo: TipoRegistro, estado?: Estado, filtros: Record<string, unknown> = {},
): Promise<Registro[]> => {
  const registros = await obtenerTodos(`${tipo}/`, estado ? { ...filtros, estado_verificacion: estado } : filtros);
  return registros.map(normalizar[tipo]);
};

/** Los tres tipos a la vez, opcionalmente en un solo estado. */
export const obtenerPorTipo = async (estado?: Estado): Promise<RegistrosPorTipo> => {
  const [ingresos, gastos, mantenimientos] = await Promise.all([
    obtenerRegistros('ingresos-guardia', estado),
    obtenerRegistros('gastos', estado),
    obtenerRegistros('mantenimientos', estado),
  ]);
  return { 'ingresos-guardia': ingresos, gastos, mantenimientos };
};

// Se envía la versión revisada: el backend responde 409 si el registro cambió entretanto
export const aprobarRegistro = (r: Pick<Registro, 'tipo' | 'id' | 'version'>) =>
  api.post(`${r.tipo}/${r.id}/aprobar/`, { fecha_ultima_actualizacion: r.version });

export const rechazarRegistro = (r: Pick<Registro, 'tipo' | 'id' | 'version'>, comentarios: string) =>
  api.post(`${r.tipo}/${r.id}/rechazar/`, { comentarios, fecha_ultima_actualizacion: r.version });
