// src/screens/Encargado/Mantenimientos/CreateMantenimientoScreen.tsx
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../../../App';
import {
  Campo, CampoFecha, Cargando, CustomButton, ErrorCarga, Fondo, Selector, useToast,
} from '../../../components';
import { useAuth } from '../../../contexts/AuthContext';
import api from '../../../services/api';
import { mensajeDeError } from '../../../services/errorHandler';
import { obtenerTodos } from '../../../services/paginacion';
import { formatLocalDate, parseLocalDate } from '../../../utils/date';
import { Factura, elegirFactura } from '../../../utils/factura';
import { parseNumero } from '../../../utils/numero';

interface Opcion {
  valor: number;
  texto: string;
}

const CreateMantenimientoScreen: React.FC<StackScreenProps<RootStackParamList, 'CreateMantenimiento'>> = ({
  navigation, route,
}) => {
  const original = route.params?.mantenimiento;
  const taxiInicial = original?.id_taxi ?? route.params?.taxiId;
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();

  const [taxis, setTaxis] = useState<Opcion[] | null>(null);
  const [tipos, setTipos] = useState<Opcion[]>([]);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [guardando, setGuardando] = useState<boolean>(false);

  const [taxiId, setTaxiId] = useState<number>(taxiInicial ?? 0);
  const [tipoId, setTipoId] = useState<number>(original?.tipo_servicio ?? 0);
  const [fecha, setFecha] = useState<Date>(original ? parseLocalDate(original.fecha_servicio) : new Date());
  const [kilometraje, setKilometraje] = useState<string>(original?.kilometraje_servicio ?? '');
  const [costo, setCosto] = useState<string>(original?.costo_servicio ?? '');
  const [taller, setTaller] = useState<string>(original?.proveedor_taller ?? '');
  const [observaciones, setObservaciones] = useState<string>(original?.observaciones ?? '');
  const [factura, setFactura] = useState<Factura | null>(null);

  const cargar = useCallback(async () => {
    setErrorCarga(null);
    try {
      const [listaTaxis, listaTipos] = await Promise.all([
        obtenerTodos('taxis/'),
        obtenerTodos('tipos-mantenimiento/'),
      ]);
      const propios = listaTaxis
        .filter((t) => t.id_encargado_asociado === user?.id || t.id_taxi === original?.id_taxi)
        .map((t) => ({ valor: t.id_taxi, texto: `${t.placa} (${t.modelo})` }));
      const activos = listaTipos
        .filter((t) => t.activo || t.id_tipo_mantenimiento === original?.tipo_servicio)
        .map((t) => ({ valor: t.id_tipo_mantenimiento, texto: t.nombre }));
      setTaxis(propios);
      setTipos(activos);
      setTaxiId((actual) => actual || propios[0]?.valor || 0);
      setTipoId((actual) => actual || activos[0]?.valor || 0);
    } catch (err) {
      setErrorCarga(mensajeDeError(err, 'No se pudieron cargar los datos del formulario.'));
    }
  }, [user?.id, original]);

  useEffect(() => { cargar(); }, [cargar]);

  const guardar = async () => {
    const km = parseNumero(kilometraje);
    const importe = parseNumero(costo);
    if (km === null || km < 0) {
      showToast('Ingresa un kilometraje válido.', 'error');
      return;
    }
    if (importe === null || importe <= 0) {
      showToast('El costo debe ser mayor que cero.', 'error');
      return;
    }
    setGuardando(true);
    try {
      const datos = {
        id_taxi: taxiId,
        tipo_servicio: tipoId,
        fecha_servicio: formatLocalDate(fecha),
        kilometraje_servicio: km,
        costo_servicio: importe,
        proveedor_taller: taller.trim(),
        observaciones: observaciones.trim(),
        // Sin una factura nueva se conserva la que ya tenía
        ...(factura && {
          url_factura_adjunta: factura.dataUri,
          url_factura_adjunta_name: factura.nombre,
        }),
      };
      if (original) {
        await api.patch(`mantenimientos/${original.id_mantenimiento}/`, datos);
      } else {
        await api.post('mantenimientos/', datos);
      }
      navigation.goBack();
    } catch (err) {
      showToast(mensajeDeError(err, 'No se pudo guardar el mantenimiento.'), 'error');
      setGuardando(false);
    }
  };

  const adjuntar = async () => {
    try {
      const elegida = await elegirFactura();
      if (elegida) setFactura(elegida);
    } catch {
      showToast('No se pudo abrir la galería.', 'error');
    }
  };

  if (errorCarga) return <Fondo><ErrorCarga mensaje={errorCarga} onReintentar={cargar} /></Fondo>;
  if (!taxis) return <Fondo><Cargando /></Fondo>;
  if (!taxis.length || !tipos.length) {
    return (
      <Fondo>
        <Text style={styles.aviso}>
          {taxis.length
            ? 'No hay tipos de mantenimiento definidos. Pide a un administrador que los cree.'
            : 'No tienes taxis asignados.'}
        </Text>
      </Fondo>
    );
  }

  return (
    <Fondo>
      {ToastContainer()}
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        {original?.comentarios_verificacion && (
          <Text style={styles.motivo}>Motivo del rechazo: {original.comentarios_verificacion}</Text>
        )}
        <Selector etiqueta="Taxi" valor={taxiId} opciones={taxis} onCambio={setTaxiId} />
        <Selector etiqueta="Tipo de servicio" valor={tipoId} opciones={tipos} onCambio={setTipoId} />
        <CampoFecha etiqueta="Fecha del servicio" valor={fecha} onCambio={setFecha} />
        <Campo etiqueta="Kilometraje" value={kilometraje} onChangeText={setKilometraje} keyboardType="numeric" />
        <Campo etiqueta="Costo" value={costo} onChangeText={setCosto} keyboardType="numeric" placeholder="Ej: 45.00" />
        <Campo etiqueta="Taller (opcional)" value={taller} onChangeText={setTaller} />
        <Campo etiqueta="Observaciones (opcional)" value={observaciones} onChangeText={setObservaciones} multiline />
        <CustomButton
          title={factura ? `Factura: ${factura.nombre}` : original?.url_factura_adjunta ? 'Cambiar factura' : 'Adjuntar factura'}
          onPress={adjuntar}
          variant="secondary"
          icon="document-attach"
          style={styles.boton}
        />
        <CustomButton
          title={original ? 'Corregir y reenviar' : 'Registrar mantenimiento'}
          onPress={guardar}
          loading={guardando}
          icon="save"
        />
      </ScrollView>
    </Fondo>
  );
};

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 40 },
  motivo: { fontSize: 15, color: '#dc3545', marginBottom: 15 },
  aviso: { fontSize: 16, color: '#555', textAlign: 'center', margin: 30 },
  boton: { marginBottom: 15 },
});

export default CreateMantenimientoScreen;
