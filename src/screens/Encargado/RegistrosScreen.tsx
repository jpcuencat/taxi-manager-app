// src/screens/Encargado/RegistrosScreen.tsx
// Ingresos, gastos y mantenimientos del encargado en un solo lugar
import React, { useState } from 'react';
import { CustomButton, Listado, Pestanas, Pildoras, TarjetaRegistro, TIPOS } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useCarga } from '../../hooks/useCarga';
import { PropsPantalla } from '../../navigation';
import { obtenerPorTipo } from '../../services/verificacion';
import { espacio } from '../../theme';
import type { Estado, Gasto, IngresoGuardia, Mantenimiento, Registro, TipoRegistro } from '../../types';

const FILTROS: { valor: Estado | 'todos'; texto: string }[] = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'pendiente', texto: 'En revisión' },
  { valor: 'rechazado', texto: 'Por corregir' },
  { valor: 'aprobado', texto: 'Aprobados' },
];

const pedirTodos = () => obtenerPorTipo();

const RegistrosScreen: React.FC<PropsPantalla<'Registros'>> = ({ navigation, route }) => {
  const { taxiId } = route.params ?? {};
  const { user } = useAuth();
  const [tipo, setTipo] = useState<TipoRegistro>(route.params?.tipo ?? 'ingresos-guardia');
  const [filtro, setFiltro] = useState<Estado | 'todos'>(route.params?.estado ?? 'todos');
  const { datos, ...carga } = useCarga(pedirTodos);

  const filtrar = (t: TipoRegistro, f: Estado | 'todos') => datos?.[t].filter(
    (r) => (!taxiId || r.taxiId === taxiId) && (f === 'todos' || r.estado === f),
  ) ?? null;

  const registrar = {
    'ingresos-guardia': { texto: 'Registrar ingreso', ir: () => navigation.navigate('CreateIngreso', { taxiId }) },
    gastos: { texto: 'Registrar gasto', ir: () => navigation.navigate('CreateGasto', { taxiId }) },
    mantenimientos: { texto: 'Registrar mantenimiento', ir: () => navigation.navigate('CreateMantenimiento', { taxiId }) },
  }[tipo];

  const corregir = (r: Registro) => {
    if (r.tipo === 'ingresos-guardia') navigation.navigate('CreateIngreso', { ingreso: r.original as IngresoGuardia });
    else if (r.tipo === 'gastos') navigation.navigate('CreateGasto', { gasto: r.original as Gasto });
    else navigation.navigate('CreateMantenimiento', { mantenimiento: r.original as Mantenimiento });
  };

  return (
    <Listado
      listado={{ ...carga, datos: filtrar(tipo, filtro) }}
      idDe={(r) => r.id}
      encabezado={(
        <>
          <Pestanas
            opciones={TIPOS.map((t) => ({ ...t, cantidad: filtrar(t.valor, filtro)?.length }))}
            valor={tipo}
            onCambio={setTipo}
          />
          <Pildoras opciones={FILTROS.map((f) => ({ ...f, cantidad: filtrar(tipo, f.valor)?.length }))} valor={filtro} onCambio={setFiltro} />
        </>
      )}
      vacio={filtro === 'todos'
        ? { titulo: 'Aún no hay registros', ayuda: 'Usa el botón de abajo para agregar el primero.' }
        : { titulo: 'Nada por aquí', ayuda: 'No hay registros en este estado.' }}
      onAgregar={registrar.ir}
      etiquetaAgregar={registrar.texto}
      renderItem={(r) => {
        // Un taxi propio puede tener mantenimientos registrados por otra persona
        const propio = r.encargadoId === user?.id;
        return (
          <TarjetaRegistro registro={r} mostrarEstado mostrarEncargado={!propio}>
            {r.estado === 'rechazado' && propio && (
              <CustomButton
                title="Corregir y reenviar"
                onPress={() => corregir(r)}
                icon="create-outline"
                size="small"
                style={{ marginTop: espacio.m }}
              />
            )}
          </TarjetaRegistro>
        );
      }}
    />
  );
};

export default RegistrosScreen;
