// src/components/CustomCard.tsx
import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, letra, radio, sombra } from '../theme';

interface CustomCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  etiqueta?: string;
  style?: StyleProp<ViewStyle>;
}

export const CustomCard: React.FC<CustomCardProps> = ({ children, onPress, etiqueta, style }) => (
  onPress ? (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      style={({ pressed }) => [styles.card, pressed && styles.presionada, style]}
    >
      {children}
    </Pressable>
  ) : <View style={[styles.card, style]}>{children}</View>
);

interface FilaProps {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  subtitulo?: string;
  derecha?: React.ReactNode;
  /** Muestra la flecha que indica que la tarjeta se puede abrir */
  flecha?: boolean;
}

/** Icono, título y subtítulo: la cabecera común de las tarjetas. */
export const FilaTarjeta: React.FC<FilaProps> = ({ icono, titulo, subtitulo, derecha, flecha }) => (
  <View style={styles.fila}>
    <View style={styles.icono}><Ionicons name={icono} size={22} color={colores.tinta} /></View>
    <View style={styles.textos}>
      <Text style={styles.titulo}>{titulo}</Text>
      {!!subtitulo && <Text style={styles.subtitulo}>{subtitulo}</Text>}
    </View>
    {derecha}
    {flecha && <Ionicons name="chevron-forward" size={20} color={colores.textoSuave} />}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colores.superficie, borderRadius: radio.l, padding: espacio.l,
    marginBottom: espacio.m, ...sombra,
  },
  presionada: { opacity: 0.8 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m },
  icono: {
    width: 44, height: 44, borderRadius: radio.m, backgroundColor: colores.primarioSuave,
    alignItems: 'center', justifyContent: 'center',
  },
  textos: { flex: 1 },
  titulo: { fontSize: letra.cuerpo, fontWeight: '700', color: colores.texto },
  subtitulo: { fontSize: 14, color: colores.textoSuave, marginTop: 2 },
});
