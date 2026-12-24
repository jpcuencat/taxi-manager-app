// src/screens/Admin/AdminTaxisScreen.tsx
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { CustomCard, FilaTarjeta, Listado } from '../../components';
import { useCarga } from '../../hooks/useCarga';
import { PropsPantalla } from '../../navigation';
import { obtenerTodos } from '../../services/paginacion';
import { colores, espacio } from '../../theme';
import type { Taxi } from '../../types';
import { formatKm } from '../../utils/formato';

const pedirTaxis = () => obtenerTodos<Taxi>('taxis/');

const AdminTaxisScreen: React.FC<PropsPantalla<'AdminTaxis'>> = ({ navigation }) => (
  <Listado
    listado={useCarga(pedirTaxis)}
    idDe={(t) => t.id_taxi}
    buscarEn={(t) => `${t.placa} ${t.modelo} ${t.id_encargado_asociado_nombre ?? 'sin encargado'}`}
    vacio={{ icono: 'car-outline', titulo: 'Aún no hay taxis', ayuda: 'Agrega el primero con el botón de abajo.' }}
    onAgregar={() => navigation.navigate('TaxiForm')}
    etiquetaAgregar="Agregar taxi"
    renderItem={(t) => (
      <CustomCard onPress={() => navigation.navigate('TaxiForm', { taxi: t })} etiqueta={`Editar taxi ${t.placa}`}>
        <FilaTarjeta
          icono="car-sport-outline"
          titulo={t.placa}
          subtitulo={`${t.modelo} ${t.ano} · ${formatKm(t.kilometraje_actual)}`}
          flecha
        />
        <Text style={[styles.encargado, !t.id_encargado_asociado && styles.sinAsignar]}>
          {t.id_encargado_asociado ? `A cargo de ${t.id_encargado_asociado_nombre}` : 'Sin encargado'}
        </Text>
      </CustomCard>
    )}
  />
);

const styles = StyleSheet.create({
  encargado: { fontSize: 15, color: colores.textoSuave, marginTop: espacio.s },
  sinAsignar: { color: colores.aviso, fontWeight: '700' },
});

export default AdminTaxisScreen;
