// src/navigation.ts
import { createNavigationContainerRef } from '@react-navigation/native';
import type { StackScreenProps } from '@react-navigation/stack';
import type { Cooperativa, Estado, Gasto, IngresoGuardia, Mantenimiento, Rol, Taxi, TipoIngreso, TipoRegistro, Usuario } from './types';

export type RootStackParamList = {
  Login: undefined;
  Recuperar: { usuario?: string } | undefined;
  MiCuenta: undefined;
  EncargadoDashboard: undefined;
  Registros: { tipo?: TipoRegistro; taxiId?: number; placa?: string; estado?: Estado } | undefined;
  // Con el registro original, el formulario corrige un rechazado
  CreateIngreso: { taxiId?: number; tipo?: TipoIngreso; ingreso?: IngresoGuardia } | undefined;
  CreateGasto: { taxiId?: number; gasto?: Gasto } | undefined;
  CreateMantenimiento: { taxiId?: number; mantenimiento?: Mantenimiento } | undefined;
  ValidatorDashboard: undefined;
  AdminDashboard: undefined;
  AdminTaxis: undefined;
  TaxiForm: { taxi?: Taxi } | undefined;
  AdminUsuarios: undefined;
  AdminCooperativas: undefined;
  CooperativaForm: { cooperativa?: Cooperativa } | undefined;
  AdminAhorros: undefined;
  // Movimientos del fondo de una persona; sin `encargado`, el propio
  Ahorro: { encargado: number; nombre: string } | undefined;
  RetiroForm: { encargado: number; nombre: string; disponible: string };
  UsuarioForm: { usuario?: Usuario } | undefined;
};

export type PropsPantalla<T extends keyof RootStackParamList> = StackScreenProps<RootStackParamList, T>;

export const INICIO_POR_ROL = {
  administrador: 'AdminDashboard',
  validador: 'ValidatorDashboard',
  encargado: 'EncargadoDashboard',
} as const satisfies Record<Rol, keyof RootStackParamList>;

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export const irAlLogin = () => {
  if (navigationRef.isReady()) navigationRef.reset({ index: 0, routes: [{ name: 'Login' }] });
};
