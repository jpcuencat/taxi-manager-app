// src/types.ts
// Formas de los datos que devuelve la API
export type Rol = 'administrador' | 'validador' | 'encargado';
export type Estado = 'pendiente' | 'aprobado' | 'rechazado';
export type TipoIngreso = 'guardia' | 'ahorro' | 'subsidio';
export type TipoRegistro = 'ingresos-guardia' | 'gastos' | 'mantenimientos';

export interface Taxi {
  id_taxi: number;
  placa: string;
  modelo: string;
  ano: number;
  kilometraje_actual: string;
  id_encargado_asociado: number | null;
  id_encargado_asociado_nombre: string | null;
  cooperativa: number | null;
  cooperativa_nombre: string | null;
}

export interface Usuario {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  rol: Rol;
  is_active: boolean;
}

export interface Cooperativa {
  id: number;
  nombre: string;
}

/** Fondo de ahorro de un encargado */
export interface Fondo {
  encargado: number;
  nombre: string;
  /** Aprobado menos lo retirado: lo que se puede sacar */
  disponible: string;
  sin_revisar: string;
  acumulado: string;
}

export interface Retiro {
  id: number;
  encargado: number;
  motivo: 'devolucion' | 'eventualidad';
  monto: string;
  fecha: string;
  detalle: string;
}

interface Verificable {
  id_taxi: number;
  id_encargado_registro: number | null;
  encargado_nombre: string | null;
  estado_verificacion: Estado;
  comentarios_verificacion: string | null;
  fecha_ultima_actualizacion: string;
}

export interface IngresoGuardia extends Verificable {
  id_ingreso_guardia: number;
  tipo: TipoIngreso;
  /** Solo en los subsidios */
  cooperativa_nombre: string | null;
  taxi_placa: string;
  fecha_pago: string;
  monto: string;
}

export interface Gasto extends Verificable {
  id_gasto: number;
  id_taxi_placa: string;
  concepto: number | null;
  concepto_nombre?: string;
  monto: string;
  fecha_gasto: string;
  descripcion: string | null;
  id_ingreso_guardia: number | null;
  url_factura_adjunta: string | null;
}

export interface Mantenimiento extends Verificable {
  id_mantenimiento: number;
  taxi_placa: string;
  tipo_servicio: number | null;
  tipo_mantenimiento_nombre: string | null;
  fecha_servicio: string;
  kilometraje_servicio: string;
  costo_servicio: string;
  proveedor_taller: string | null;
  observaciones: string | null;
  url_factura_adjunta: string | null;
}

/** Vista común de ingresos, gastos y mantenimientos para listas y verificación. */
export interface Registro {
  tipo: TipoRegistro;
  id: number;
  titulo: string;
  placa: string;
  taxiId: number;
  monto: string;
  fecha: string;
  encargado: string;
  encargadoId: number | null;
  detalle: string | null;
  facturaUrl: string | null;
  estado: Estado;
  motivo: string | null;
  /** Última modificación: identifica la versión que se está revisando */
  version: string;
  original: IngresoGuardia | Gasto | Mantenimiento;
}
