// src/components/Pantalla.tsx
import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, letra, radio, sinContornoWeb } from '../theme';
import CustomButton from './CustomButton';

export const Fondo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={styles.fondo}><View style={styles.ancho}>{children}</View></View>
);

interface PortadaProps {
  saludo: string;
  titulo: string;
  onSalir?: () => void;
  onCuenta?: () => void;
  onVolver?: () => void;
}

/** Encabezado de las pantallas de inicio de cada rol. */
export const Portada: React.FC<PortadaProps> = ({ saludo, titulo, onSalir, onCuenta, onVolver }) => {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.portada, { paddingTop: top + espacio.l }]}>
      {onVolver && (
        <Pressable onPress={onVolver} style={styles.botonPortada} accessibilityRole="button" accessibilityLabel="Volver">
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </Pressable>
      )}
      <View style={styles.flex}>
        <Text style={styles.saludo}>{saludo}</Text>
        <Text style={styles.tituloPortada} accessibilityRole="header">{titulo}</Text>
      </View>
      {onCuenta && (
        <Pressable
          onPress={onCuenta}
          style={[styles.botonPortada, styles.cuenta]}
          accessibilityRole="button"
          accessibilityLabel="Mi cuenta y contraseña"
        >
          <Ionicons name="person-outline" size={20} color="#fff" />
        </Pressable>
      )}
      {onSalir && (
        <Pressable onPress={onSalir} style={styles.salir} accessibilityRole="button" accessibilityLabel="Cerrar sesión">
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <Text style={styles.salirTexto}>Salir</Text>
        </Pressable>
      )}
    </View>
  );
};

export const Cargando: React.FC = () => (
  <View style={styles.centrado}>
    <ActivityIndicator size="large" color={colores.tinta} />
    <Text style={styles.nota}>Cargando...</Text>
  </View>
);

export const ErrorCarga: React.FC<{ mensaje: string; onReintentar: () => void }> = ({ mensaje, onReintentar }) => (
  <View style={styles.centrado}>
    <Ionicons name="cloud-offline-outline" size={56} color={colores.textoSuave} />
    <Text style={styles.mensaje}>{mensaje}</Text>
    <CustomButton title="Reintentar" onPress={onReintentar} icon="refresh" />
  </View>
);

interface VacioProps {
  icono?: keyof typeof Ionicons.glyphMap;
  titulo: string;
  ayuda?: string;
}

export const Vacio: React.FC<VacioProps> = ({ icono = 'file-tray-outline', titulo, ayuda }) => (
  <View style={styles.vacio}>
    <Ionicons name={icono} size={56} color={colores.textoSuave} />
    <Text style={styles.mensaje}>{titulo}</Text>
    {!!ayuda && <Text style={styles.nota}>{ayuda}</Text>}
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
  idDe: (item: T) => number | string;
  renderItem: (item: T) => React.ReactElement;
  vacio: VacioProps;
  /** Texto por el que se puede buscar; sin esto no se muestra el buscador */
  buscarEn?: (item: T) => string;
  encabezado?: React.ReactElement;
  onAgregar?: () => void;
  etiquetaAgregar?: string;
}

/** Listado con carga, error, estado vacío, búsqueda y botón para agregar. */
export const Listado = <T,>({
  listado, idDe, renderItem, vacio, buscarEn, encabezado, onAgregar, etiquetaAgregar,
}: ListadoProps<T>) => {
  const [busqueda, setBusqueda] = useState<string>('');
  const { bottom } = useSafeAreaInsets();
  const texto = busqueda.trim().toLowerCase();
  const visibles = listado.datos?.filter((d) => !buscarEn || buscarEn(d).toLowerCase().includes(texto));

  const contenido = () => {
    if (listado.error) return <ErrorCarga mensaje={listado.error} onReintentar={listado.cargar} />;
    if (!visibles) return <Cargando />;
    return (
      <FlatList
        data={visibles}
        keyExtractor={(item) => String(idDe(item))}
        renderItem={({ item }) => renderItem(item)}
        contentContainerStyle={styles.lista}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={texto ? <Vacio icono="search" titulo="Sin resultados" ayuda="Prueba con otra búsqueda." /> : <Vacio {...vacio} />}
        refreshControl={<RefreshControl refreshing={listado.refrescando} onRefresh={listado.refrescar} />}
      />
    );
  };

  return (
    <Fondo>
      {encabezado}
      {buscarEn && (
        <View style={styles.buscador}>
          <Ionicons name="search" size={20} color={colores.textoSuave} />
          <TextInput
            style={styles.buscadorTexto}
            value={busqueda}
            onChangeText={setBusqueda}
            placeholder="Buscar"
            placeholderTextColor={colores.textoSuave}
            accessibilityLabel="Buscar"
            autoCapitalize="none"
          />
        </View>
      )}
      <View style={styles.flex}>{contenido()}</View>
      {onAgregar && !!etiquetaAgregar && (
        <View style={[styles.pie, { paddingBottom: bottom + espacio.m }]}>
          <CustomButton title={etiquetaAgregar} onPress={onAgregar} icon="add" />
        </View>
      )}
    </Fondo>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fondo: { flex: 1, backgroundColor: colores.fondo },
  ancho: { flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center' },
  portada: {
    flexDirection: 'row', alignItems: 'center', gap: espacio.m, backgroundColor: colores.tinta,
    paddingHorizontal: espacio.l, paddingBottom: espacio.xl,
    borderBottomLeftRadius: radio.l, borderBottomRightRadius: radio.l,
  },
  saludo: { fontSize: letra.cuerpo, color: colores.sobreTintaSuave },
  tituloPortada: { fontSize: letra.portada, fontWeight: '800', color: colores.sobreTinta },
  botonPortada: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  cuenta: { borderRadius: radio.pildora, backgroundColor: colores.tintaSuave },
  salir: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: espacio.m,
    borderRadius: radio.pildora, backgroundColor: colores.tintaSuave,
  },
  salirTexto: { color: '#fff', fontSize: 15, fontWeight: '600' },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: espacio.xl, gap: espacio.l },
  vacio: { alignItems: 'center', padding: espacio.xxl, gap: espacio.m },
  mensaje: { fontSize: letra.subtitulo, fontWeight: '600', color: colores.texto, textAlign: 'center' },
  nota: { fontSize: letra.cuerpo, color: colores.textoSuave, textAlign: 'center', lineHeight: 22 },
  lista: { padding: espacio.l, flexGrow: 1 },
  buscador: {
    flexDirection: 'row', alignItems: 'center', gap: espacio.s, marginHorizontal: espacio.l, marginTop: espacio.l,
    paddingHorizontal: espacio.m, borderRadius: radio.m, borderWidth: 1, borderColor: colores.borde,
    backgroundColor: colores.superficie,
  },
  buscadorTexto: { flex: 1, minWidth: 0, ...sinContornoWeb, minHeight: 48, fontSize: letra.cuerpo, color: colores.texto },
  pie: {
    paddingHorizontal: espacio.l, paddingTop: espacio.m, backgroundColor: colores.superficie,
    borderTopWidth: 1, borderTopColor: colores.borde,
  },
});
