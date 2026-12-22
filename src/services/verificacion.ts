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
  }),
};

/** Trae todos los pendientes de un tipo. */
export const obtenerPendientes = async (tipo: TipoRegistro): Promise<RegistroPendiente[]> => {
  const registros = await obtenerTodos(`${tipo}/`, { estado_verificacion: 'pendiente' });
  return registros.map(normalizar[tipo]);
};

export const aprobarRegistro = (tipo: TipoRegistro, id: number) =>
  api.post(`${tipo}/${id}/aprobar/`, {});

export const rechazarRegistro = (tipo: TipoRegistro, id: number, comentarios: string) =>
  api.post(`${tipo}/${id}/rechazar/`, { comentarios });
