// src/screens/Encargado/Mantenimientos/MantenimientosScreen.tsx
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../../../App';
import { CustomButton, CustomCard, Listado } from '../../../components';
import { useAuth } from '../../../contexts/AuthContext';
import { useListado } from '../../../hooks/useListado';

export interface Mantenimiento {
  id_mantenimiento: number;
  id_taxi: number;
  id_encargado_registro: number | null;
  taxi_placa: string;
  tipo_servicio: number | null;
  tipo_mantenimiento_nombre: string | null;
  fecha_servicio: string;
  kilometraje_servicio: string;
  costo_servicio: string;
  proveedor_taller: string | null;
  observaciones: string | null;
  url_factura_adjunta: string | null;
  estado_verificacion: 'pendiente' | 'aprobado' | 'rechazado';
  comentarios_verificacion: string | null;
}

const COLOR_ESTADO = { aprobado: '#28a745', rechazado: '#dc3545', pendiente: '#b8860b' };

const MantenimientosScreen: React.FC<StackScreenProps<RootStackParamList, 'Mantenimientos'>> = ({
  navigation, route,
}) => {
  const taxiId = route.params?.taxiId;
  const { user } = useAuth();
  const listado = useListado<Mantenimiento>(navigation, 'mantenimientos/');
  const datos = listado.datos && listado.datos.filter((m) => !taxiId || m.id_taxi === taxiId);

  return (
    <Listado
      listado={{ ...listado, datos }}
      idDe={(m) => m.id_mantenimiento}
      vacio="No hay mantenimientos registrados."
      onAgregar={() => navigation.navigate('CreateMantenimiento', { taxiId })}
      etiquetaAgregar="Registrar mantenimiento"
      renderItem={(m) => (
        <CustomCard style={styles.card}>
          <CustomCard.Header
            title={m.tipo_mantenimiento_nombre || 'Mantenimiento'}
            subtitle={`Taxi: ${m.taxi_placa}`}
            icon="construct"
          />
          <CustomCard.Content>
            <Text style={styles.texto}>Costo: ${m.costo_servicio}</Text>
            <Text style={styles.texto}>Fecha: {m.fecha_servicio}</Text>
            <Text style={styles.texto}>Kilometraje: {m.kilometraje_servicio}</Text>
            {!!m.proveedor_taller && <Text style={styles.texto}>Taller: {m.proveedor_taller}</Text>}
            {!!m.observaciones && <Text style={styles.texto}>{m.observaciones}</Text>}
            <Text style={[styles.estado, { color: COLOR_ESTADO[m.estado_verificacion] }]}>
              Estado: {m.estado_verificacion}
            </Text>
            {m.estado_verificacion === 'rechazado' && (
              <>
                {!!m.comentarios_verificacion && (
                  <Text style={styles.motivo}>Motivo: {m.comentarios_verificacion}</Text>
                )}
                {m.id_encargado_registro === user?.id && (
                  <CustomButton
                    title="Corregir y reenviar"
                    onPress={() => navigation.navigate('CreateMantenimiento', { mantenimiento: m })}
                    icon="create"
                    size="small"
                    style={styles.corregir}
                  />
                )}
              </>
            )}
          </CustomCard.Content>
        </CustomCard>
      )}
    />
  );
};

const styles = StyleSheet.create({
  card: { marginHorizontal: 0, marginVertical: 6 },
  texto: { fontSize: 16, color: '#555', marginBottom: 4 },
  estado: { fontSize: 16, fontWeight: 'bold', marginTop: 5 },
  motivo: { fontSize: 15, color: '#dc3545', marginTop: 4 },
  corregir: { marginTop: 10 },
});

export default MantenimientosScreen;
