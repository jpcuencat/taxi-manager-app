// src/screens/Encargado/CreateGastoScreen.tsx
import React, { useCallback, useState } from 'react';
import {
  Campo, CampoFactura, CampoFecha, Cargando, CustomButton, ErrorCarga, Fondo, Formulario, Selector, Vacio,
} from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useCarga } from '../../hooks/useCarga';
import { useGuardar } from '../../hooks/useGuardar';
import { PropsPantalla } from '../../navigation';
import { obtenerTodos } from '../../services/paginacion';
import { obtenerTaxisPropios, opcionesDeTaxi } from '../../services/taxis';
import { espacio } from '../../theme';
import type { IngresoGuardia } from '../../types';
import { formatLocalDate, parseLocalDate } from '../../utils/date';
import { Factura } from '../../utils/factura';
import { formatFecha, formatMonto } from '../../utils/formato';
import { AYUDA_NUMERO, numeroEditable, parseNumero } from '../../utils/numero';

interface Concepto { id_concepto_gasto: number; nombre: string }

const CreateGastoScreen: React.FC<PropsPantalla<'CreateGasto'>> = ({ navigation, route }) => {
  const original = route.params?.gasto; // Rechazado que se corrige
  // Hay gastos antiguos sin ingreso relacionado: al corregirlos no se exige
  const sinIngreso = !!original && !original.id_ingreso_guardia;
  const { user } = useAuth();
  const { guardar, guardando, errores } = useGuardar('gastos', original?.id_gasto);

  const [taxiId, setTaxiId] = useState<number | null>(original?.id_taxi ?? route.params?.taxiId ?? null);
  const [conceptoId, setConceptoId] = useState<number | null>(original?.concepto ?? null);
  const [elegidoId, setElegidoId] = useState<number | null>(original?.id_ingreso_guardia ?? null);
  const [fecha, setFecha] = useState<Date>(original ? parseLocalDate(original.fecha_gasto) : new Date());
  const [monto, setMonto] = useState<string>(numeroEditable(original?.monto));
  const [descripcion, setDescripcion] = useState<string>(original?.descripcion ?? '');
  const [factura, setFactura] = useState<Factura | null>(null);

  const { datos, error, cargar } = useCarga(useCallback(async () => {
    const [propios, conceptos, ingresos] = await Promise.all([
      obtenerTaxisPropios(user?.id),
      obtenerTodos<Concepto>('conceptos-gasto/'),
      obtenerTodos<IngresoGuardia>('ingresos-guardia/', { tipo: 'guardia' }),
    ]);
    const taxis = opcionesDeTaxi(propios);
    if (original && !taxis.some((o) => o.valor === original.id_taxi)) {
      taxis.push({ valor: original.id_taxi, texto: original.id_taxi_placa });
    }
    if (taxis.length === 1) setTaxiId(taxis[0].valor);
    return { taxis, ingresos, conceptos: conceptos.map((c) => ({ valor: c.id_concepto_gasto, texto: c.nombre })) };
  }, [user?.id, original]));

  if (error) return <Fondo><ErrorCarga mensaje={error} onReintentar={cargar} /></Fondo>;
  if (!datos) return <Fondo><Cargando /></Fondo>;
  if (!datos.taxis.length) {
    return <Fondo><Vacio icono="car-outline" titulo="Aún no tienes taxis" ayuda="Pide a un administrador que te asigne uno." /></Fondo>;
  }
  if (!datos.conceptos.length) {
    return <Fondo><Vacio titulo="Faltan los conceptos de gasto" ayuda="Pide a un administrador que los cree." /></Fondo>;
  }

  // El backend exige que el gasto y su ingreso sean del mismo taxi. Por defecto, el más reciente.
  const ingresosDelTaxi = datos.ingresos.filter((i) => i.id_taxi === taxiId);
  const elegido = ingresosDelTaxi.find((i) => i.id_ingreso_guardia === elegidoId);
  const ingresoId = elegido?.id_ingreso_guardia ?? (sinIngreso ? null : ingresosDelTaxi[0]?.id_ingreso_guardia ?? null);
  const faltaIngreso = !!taxiId && !sinIngreso && !ingresosDelTaxi.length;

  const enviar = () => {
    const importe = parseNumero(monto);
    guardar(
      {
        id_taxi: taxiId,
        concepto: conceptoId,
        monto: importe,
        fecha_gasto: formatLocalDate(fecha),
        descripcion: descripcion.trim(),
        id_ingreso_guardia: ingresoId,
        // Sin una factura nueva se conserva la que ya tenía
        ...(factura && { url_factura_adjunta: factura.dataUri, url_factura_adjunta_name: factura.nombre }),
      },
      {
        monto: importe === null ? AYUDA_NUMERO : importe <= 0 ? 'Debe ser mayor que cero.' : undefined,
        concepto: conceptoId ? undefined : 'Elige en qué se gastó.',
        id_taxi: taxiId ? undefined : 'Elige el taxi.',
        id_ingreso_guardia: faltaIngreso ? 'Registra primero un ingreso de guardia de este taxi.' : undefined,
      },
      original ? 'Gasto corregido y reenviado' : 'Gasto registrado',
    );
  };

  return (
    <Formulario
      boton={original ? 'Corregir y reenviar' : 'Guardar gasto'}
      onGuardar={enviar}
      guardando={guardando}
      motivoRechazo={original?.comentarios_verificacion}
    >
      <Campo
        etiqueta="¿Cuánto gastaste?" prefijo="$" destacado value={monto} onChangeText={setMonto}
        keyboardType="decimal-pad" placeholder="0,00" error={errores.monto}
      />
      <Selector
        etiqueta="¿En qué?" valor={conceptoId} opciones={datos.conceptos} onCambio={setConceptoId}
        placeholder="Elige el concepto" error={errores.concepto}
      />
      <Selector etiqueta="Taxi" valor={taxiId} opciones={datos.taxis} onCambio={setTaxiId} placeholder="Elige el taxi" error={errores.id_taxi} />
      {!!taxiId && (
        <Selector
          etiqueta="Ingreso relacionado"
          valor={ingresoId}
          opciones={[
            ...(sinIngreso ? [{ valor: null, texto: 'Sin ingreso relacionado' }] : []),
            ...ingresosDelTaxi.map((i) => ({
              valor: i.id_ingreso_guardia,
              texto: `${formatFecha(i.fecha_pago)} · ${formatMonto(i.monto)}`,
            })),
          ]}
          onCambio={setElegidoId}
          placeholder="Este taxi aún no tiene ingresos"
          ayuda={faltaIngreso ? 'Cada gasto se descuenta de un ingreso del mismo taxi.' : undefined}
          error={errores.id_ingreso_guardia}
        />
      )}
      {faltaIngreso && (
        <CustomButton
          title="Registrar un ingreso"
          variant="secondary"
          icon="cash-outline"
          onPress={() => navigation.navigate('CreateIngreso', { taxiId: taxiId ?? undefined })}
          style={{ marginTop: -espacio.m, marginBottom: espacio.xl }}
        />
      )}
      <CampoFecha etiqueta="Fecha" valor={fecha} onCambio={setFecha} error={errores.fecha_gasto} />
      <CampoFactura
        valor={factura} onCambio={setFactura} tieneAnterior={!!original?.url_factura_adjunta}
        error={errores.url_factura_adjunta}
      />
      <Campo
        etiqueta="Nota (opcional)" value={descripcion} onChangeText={setDescripcion} multiline
        placeholder="Ej: tanque lleno" error={errores.descripcion}
      />
    </Formulario>
  );
};

export default CreateGastoScreen;
