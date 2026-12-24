// src/components/Opciones.tsx
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, letra, radio, sombra } from '../theme';

interface Opcion<T extends string> {
  valor: T;
  texto: string;
  cantidad?: number;
  icono?: keyof typeof Ionicons.glyphMap;
}

interface Props<T extends string> {
  opciones: Opcion<T>[];
  valor: T | null;
  onCambio: (valor: T) => void;
  disabled?: boolean;
}

/** Píldoras para filtrar o elegir entre pocas opciones. */
export const Pildoras = <T extends string>({ opciones, valor, onCambio }: Props<T>) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    style={styles.tira}
    contentContainerStyle={styles.pildoras}
    keyboardShouldPersistTaps="handled"
  >
    {opciones.map((o) => {
      const activa = o.valor === valor;
      return (
        <Pressable
          key={o.valor}
          onPress={() => onCambio(o.valor)}
          accessibilityRole="button"
          accessibilityState={{ selected: activa }}
          style={({ pressed }) => [styles.pildora, activa && styles.activa, pressed && styles.presionada]}
        >
          <Text style={[styles.pildoraTexto, activa && styles.textoActivo]}>
            {o.texto}{o.cantidad === undefined ? '' : ` ${o.cantidad}`}
          </Text>
        </Pressable>
      );
    })}
  </ScrollView>
);

/** Pestañas de ancho completo para cambiar de sección. */
export const Pestanas = <T extends string>({ opciones, valor, onCambio, disabled }: Props<T>) => (
  <View style={styles.pestanas} accessibilityRole="tablist">
    {opciones.map((o) => {
      const activa = o.valor === valor;
      return (
        <Pressable
          key={o.valor}
          onPress={() => onCambio(o.valor)}
          disabled={disabled}
          accessibilityRole="tab"
          accessibilityState={{ selected: activa }}
          style={({ pressed }) => [styles.pestana, activa && styles.activa, pressed && styles.presionada]}
        >
          {o.icono && <Ionicons name={o.icono} size={20} color={activa ? '#fff' : colores.textoSuave} />}
          <Text style={[styles.pestanaTexto, activa && styles.textoActivo]} numberOfLines={1} adjustsFontSizeToFit>
            {o.texto}{o.cantidad === undefined ? '' : ` (${o.cantidad})`}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  tira: { flexGrow: 0 },
  pildoras: { gap: espacio.s, paddingHorizontal: espacio.l, paddingVertical: espacio.s },
  pildora: {
    minHeight: 44, justifyContent: 'center', paddingHorizontal: espacio.l, borderRadius: radio.pildora,
    borderWidth: 1, borderColor: colores.borde, backgroundColor: colores.superficie,
  },
  pildoraTexto: { fontSize: 15, fontWeight: '600', color: colores.textoSuave },
  pestanas: {
    flexDirection: 'row', gap: espacio.xs, padding: espacio.xs, marginHorizontal: espacio.l,
    marginTop: espacio.l, marginBottom: espacio.s, borderRadius: radio.l, backgroundColor: colores.superficie, ...sombra,
  },
  pestana: {
    flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2,
    borderRadius: radio.m, paddingHorizontal: espacio.xs,
  },
  pestanaTexto: { fontSize: letra.nota, fontWeight: '600', color: colores.textoSuave },
  activa: { backgroundColor: colores.tinta, borderColor: colores.tinta },
  textoActivo: { color: '#fff' },
  presionada: { opacity: 0.75 },
});

