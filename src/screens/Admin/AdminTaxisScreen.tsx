// src/screens/Admin/AdminTaxisScreen.tsx
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';
import { CustomCard, Listado } from '../../components';
import { useListado } from '../../hooks/useListado';

export interface TaxiAdmin {
  id_taxi: number;
  placa: string;
  modelo: string;
  ano: number;
  kilometraje_actual: string;
  id_encargado_asociado: number | null;
  id_encargado_asociado_nombre: string | null;
}

const AdminTaxisScreen: React.FC<StackScreenProps<RootStackParamList, 'AdminTaxis'>> = ({ navigation }) => {
  const listado = useListado<TaxiAdmin>(navigation, 'taxis/');
  return (
    <Listado
      listado={listado}
      idDe={(t) => t.id_taxi}
      vacio="No hay taxis registrados."
      onAgregar={() => navigation.navigate('TaxiForm')}
      etiquetaAgregar="Agregar taxi"
      renderItem={(t) => (
        <CustomCard style={styles.card} onPress={() => navigation.navigate('TaxiForm', { taxi: t })}>
          <CustomCard.Header title={t.placa} subtitle={`${t.modelo} (${t.ano})`} icon="car-sport" />
          <CustomCard.Content>
            <Text style={styles.texto}>Kilometraje: {t.kilometraje_actual}</Text>
            <Text style={styles.texto}>Encargado: {t.id_encargado_asociado_nombre || 'Sin asignar'}</Text>
          </CustomCard.Content>
        </CustomCard>
      )}
    />
  );
};

const styles = StyleSheet.create({
  card: { marginHorizontal: 0, marginVertical: 6 },
  texto: { fontSize: 15, color: '#555', marginBottom: 4 },
});

export default AdminTaxisScreen;
