// src/components/Pantalla.tsx
import React from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from './CustomButton';

export const Fondo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <LinearGradient
    colors={['#f3e7e9', '#e3eeff']}
    start={{ x: 0, y: 0.5 }}
    end={{ x: 1, y: 0.5 }}
    style={styles.fondo}
  >
    {children}
  </LinearGradient>
);

export const Cargando: React.FC = () => (
  <View style={styles.centrado}>
    <ActivityIndicator size="large" color="#007bff" />
    <Text>Cargando...</Text>
  </View>
);

export const ErrorCarga: React.FC<{ mensaje: string; onReintentar: () => void }> = ({ mensaje, onReintentar }) => (
  <View style={styles.centrado}>
    <Text style={styles.error}>{mensaje}</Text>
    <CustomButton title="Reintentar" onPress={onReintentar} icon="refresh" />
  </View>
);

interface ListadoProps<T> {
  listado: {
    datos: T[] | null;
    error: string | null;
    refrescando: boolean;
    cargar: () => void;
    refrescar: () => void;
  };
  idDe: (item: T) => number;
  renderItem: (item: T) => React.ReactElement;
  vacio: string;
  onAgregar: () => void;
  etiquetaAgregar: string;
}

/** Pantalla de listado con botón flotante para agregar. */
export const Listado = <T,>({
  listado, idDe, renderItem, vacio, onAgregar, etiquetaAgregar,
}: ListadoProps<T>) => {
  if (listado.error) {
    return <Fondo><ErrorCarga mensaje={listado.error} onReintentar={listado.cargar} /></Fondo>;
  }
  if (!listado.datos) {
    return <Fondo><Cargando /></Fondo>;
  }
  return (
    <Fondo>
      <FlatList
        data={listado.datos}
        keyExtractor={(item) => String(idDe(item))}
        renderItem={({ item }) => renderItem(item)}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Text style={styles.vacio}>{vacio}</Text>}
        refreshControl={<RefreshControl refreshing={listado.refrescando} onRefresh={listado.refrescar} />}
      />
      <TouchableOpacity
        style={styles.agregar}
        onPress={onAgregar}
        accessibilityRole="button"
        accessibilityLabel={etiquetaAgregar}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </Fondo>
  );
};

const styles = StyleSheet.create({
  fondo: { flex: 1 },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  error: { color: '#dc3545', fontSize: 16, marginBottom: 10, textAlign: 'center' },
  lista: { padding: 20, paddingBottom: 100 },
  vacio: { textAlign: 'center', marginTop: 30, fontSize: 16, color: '#777' },
  agregar: {
    position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#007bff', justifyContent: 'center', alignItems: 'center', elevation: 5,
  },
});
