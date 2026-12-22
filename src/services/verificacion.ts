// src/services/verificacion.ts
// Consulta y verificación de registros pendientes (panel del validador)
import api from './api';
import { obtenerTodos } from './paginacion';

export type TipoRegistro = 'ingresos-guardia' | 'gastos' | 'mantenimientos';

export interface RegistroPendiente {
  id: number;
  titulo: string;
  placa: string;
  monto: string;
  fecha: string;
  encargado: string;
  detalle: string | null;
  facturaUrl: string | null;
  /** Última modificación: identifica la versión que se está revisando */
  version: string;
}

const normalizar: Record<TipoRegistro, (r: any) => RegistroPendiente> = {
  'ingresos-guardia': (r) => ({
    id: r.id_ingreso_guardia,
    titulo: 'Ingreso de guardia',
    placa: r.taxi_placa,
    monto: r.monto,
    fecha: r.fecha_pago,
    encargado: r.encargado_nombre || 'Sin encargado',
    detalle: null,
    facturaUrl: null,
    version: r.fecha_ultima_actualizacion,
  }),
  gastos: (r) => ({
    id: r.id_gasto,
    titulo: r.concepto_nombre || 'Sin concepto',
    placa: r.id_taxi_placa,
    monto: r.monto,
    fecha: r.fecha_gasto,
    encargado: r.encargado_nombre || 'Sin encargado',
    detalle: r.descripcion || null,
    facturaUrl: r.url_factura_adjunta || null,
    version: r.fecha_ultima_actualizacion,
  }),
  mantenimientos: (r) => ({
    id: r.id_mantenimiento,
    titulo: r.tipo_mantenimiento_nombre || 'Mantenimiento',
    placa: r.taxi_placa,
    monto: r.costo_servicio,
    fecha: r.fecha_servicio,
    encargado: r.encargado_nombre || 'Sin encargado',
    detalle: r.observaciones || null,
    facturaUrl: r.url_factura_adjunta || null,
    version: r.fecha_ultima_actualizacion,
  }),
};

/** Trae todos los pendientes de un tipo. */
export const obtenerPendientes = async (tipo: TipoRegistro): Promise<RegistroPendiente[]> => {
  const registros = await obtenerTodos(`${tipo}/`, { estado_verificacion: 'pendiente' });
  return registros.map(normalizar[tipo]);
};

// Se envía la versión revisada: el backend responde 409 si el registro cambió entretanto
export const aprobarRegistro = (tipo: TipoRegistro, registro: RegistroPendiente) =>
  api.post(`${tipo}/${registro.id}/aprobar/`, { fecha_ultima_actualizacion: registro.version });

export const rechazarRegistro = (tipo: TipoRegistro, registro: RegistroPendiente, comentarios: string) =>
  api.post(`${tipo}/${registro.id}/rechazar/`, {
    comentarios,
    fecha_ultima_actualizacion: registro.version,
  });
