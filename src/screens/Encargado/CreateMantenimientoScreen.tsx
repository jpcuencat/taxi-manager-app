// src/screens/Encargado/CreateMantenimientoScreen.tsx
import React, { useCallback, useState } from 'react';
import {
  Campo, CampoFactura, CampoFecha, Cargando, ErrorCarga, Fondo, Formulario, Selector, Vacio,
} from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useCarga } from '../../hooks/useCarga';
import { useGuardar } from '../../hooks/useGuardar';
import { PropsPantalla } from '../../navigation';
import { obtenerTodos } from '../../services/paginacion';
import { obtenerTaxisPropios, opcionesDeTaxi } from '../../services/taxis';
import { formatLocalDate, parseLocalDate } from '../../utils/date';
import { Factura } from '../../utils/factura';
import { AYUDA_NUMERO, numeroEditable, parseNumero } from '../../utils/numero';

interface Tipo { id_tipo_mantenimiento: number; nombre: string; activo: boolean }

const CreateMantenimientoScreen: React.FC<PropsPantalla<'CreateMantenimiento'>> = ({ route }) => {
  const original = route.params?.mantenimiento; // Rechazado que se corrige
  const { user } = useAuth();
  const { guardar, guardando, errores } = useGuardar('mantenimientos', original?.id_mantenimiento);

  const [taxiId, setTaxiId] = useState<number | null>(original?.id_taxi ?? route.params?.taxiId ?? null);
  const [tipoId, setTipoId] = useState<number | null>(original?.tipo_servicio ?? null);
  const [fecha, setFecha] = useState<Date>(original ? parseLocalDate(original.fecha_servicio) : new Date());
  const [kilometraje, setKilometraje] = useState<string>(numeroEditable(original?.kilometraje_servicio));
  const [costo, setCosto] = useState<string>(numeroEditable(original?.costo_servicio));
  const [taller, setTaller] = useState<string>(original?.proveedor_taller ?? '');
  const [observaciones, setObservaciones] = useState<string>(original?.observaciones ?? '');
  const [factura, setFactura] = useState<Factura | null>(null);

  const { datos, error, cargar } = useCarga(useCallback(async () => {
    const [propios, tipos] = await Promise.all([
      obtenerTaxisPropios(user?.id),
      obtenerTodos<Tipo>('tipos-mantenimiento/'),
    ]);
    const taxis = opcionesDeTaxi(propios);
    if (original && !taxis.some((o) => o.valor === original.id_taxi)) {
      taxis.push({ valor: original.id_taxi, texto: original.taxi_placa });
    }
    if (taxis.length === 1) setTaxiId(taxis[0].valor);
    return {
      taxis,
      tipos: tipos
        .filter((t) => t.activo || t.id_tipo_mantenimiento === original?.tipo_servicio)
        .map((t) => ({ valor: t.id_tipo_mantenimiento, texto: t.nombre })),
    };
  }, [user?.id, original]));

  const enviar = () => {
    const km = parseNumero(kilometraje);
    const importe = parseNumero(costo);
    guardar(
      {
        id_taxi: taxiId,
        tipo_servicio: tipoId,
        fecha_servicio: formatLocalDate(fecha),
        kilometraje_servicio: km,
        costo_servicio: importe,
        proveedor_taller: taller.trim(),
        observaciones: observaciones.trim(),
        // Sin una factura nueva se conserva la que ya tenía
        ...(factura && { url_factura_adjunta: factura.dataUri, url_factura_adjunta_name: factura.nombre }),
      },
      {
        costo_servicio: importe === null ? AYUDA_NUMERO : importe <= 0 ? 'Debe ser mayor que cero.' : undefined,
        tipo_servicio: tipoId ? undefined : 'Elige el servicio.',
        id_taxi: taxiId ? undefined : 'Elige el taxi.',
        kilometraje_servicio: km === null ? AYUDA_NUMERO : km < 0 ? 'No puede ser negativo.' : undefined,
      },
      original ? 'Mantenimiento corregido y reenviado' : 'Mantenimiento registrado',
    );
  };

  if (error) return <Fondo><ErrorCarga mensaje={error} onReintentar={cargar} /></Fondo>;
  if (!datos) return <Fondo><Cargando /></Fondo>;
  if (!datos.taxis.length) {
    return <Fondo><Vacio icono="car-outline" titulo="Aún no tienes taxis" ayuda="Pide a un administrador que te asigne uno." /></Fondo>;
  }
  if (!datos.tipos.length) {
    return <Fondo><Vacio titulo="Faltan los tipos de mantenimiento" ayuda="Pide a un administrador que los cree." /></Fondo>;
  }
  return (
    <Formulario
      boton={original ? 'Corregir y reenviar' : 'Guardar mantenimiento'}
      onGuardar={enviar}
      guardando={guardando}
      motivoRechazo={original?.comentarios_verificacion}
    >
      <Campo
        etiqueta="¿Cuánto costó?" prefijo="$" destacado value={costo} onChangeText={setCosto}
        keyboardType="decimal-pad" placeholder="0,00" error={errores.costo_servicio}
      />
      <Selector
        etiqueta="Servicio" valor={tipoId} opciones={datos.tipos} onCambio={setTipoId}
        placeholder="Elige el servicio" error={errores.tipo_servicio}
      />
      <Selector etiqueta="Taxi" valor={taxiId} opciones={datos.taxis} onCambio={setTaxiId} placeholder="Elige el taxi" error={errores.id_taxi} />
      <Campo
        etiqueta="Kilometraje" value={kilometraje} onChangeText={setKilometraje} keyboardType="decimal-pad"
        placeholder="Ej: 85000" ayuda="El que marca el tablero" error={errores.kilometraje_servicio}
      />
      <CampoFecha etiqueta="Fecha" valor={fecha} onCambio={setFecha} error={errores.fecha_servicio} />
      <CampoFactura
        valor={factura} onCambio={setFactura} tieneAnterior={!!original?.url_factura_adjunta}
        error={errores.url_factura_adjunta}
      />
      <Campo etiqueta="Taller (opcional)" value={taller} onChangeText={setTaller} error={errores.proveedor_taller} />
      <Campo
        etiqueta="Nota (opcional)" value={observaciones} onChangeText={setObservaciones} multiline
        error={errores.observaciones}
      />
    </Formulario>
  );
};

export default CreateMantenimientoScreen;
