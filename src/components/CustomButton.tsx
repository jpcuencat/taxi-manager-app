// src/components/CustomButton.tsx
import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, letra, radio } from '../theme';

const VARIANTES = {
  primary: { fondo: colores.primario, texto: colores.tinta, borde: colores.primario },
  secondary: { fondo: colores.superficie, texto: colores.tinta, borde: colores.borde },
  success: { fondo: colores.exito, texto: '#fff', borde: colores.exito },
  danger: { fondo: colores.superficie, texto: colores.error, borde: colores.error },
  dangerSolid: { fondo: colores.error, texto: '#fff', borde: colores.error },
};

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: keyof typeof VARIANTES;
  size?: 'small' | 'medium';
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  title, onPress, disabled = false, loading = false, variant = 'primary', size = 'medium', icon, style,
}) => {
  const v = VARIANTES[variant];
  const inactivo = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactivo, busy: loading }}
      style={({ pressed }) => [
        styles.boton,
        { minHeight: size === 'small' ? 44 : 52, backgroundColor: v.fondo, borderColor: v.borde },
        pressed && styles.presionado,
        disabled && styles.deshabilitado,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={v.texto} /> : icon && <Ionicons name={icon} size={20} color={v.texto} />}
      <Text style={[styles.texto, { color: v.texto }]}>{title}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  boton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: espacio.s,
    paddingHorizontal: espacio.l, paddingVertical: espacio.s, borderRadius: radio.m, borderWidth: 1.5,
  },
  presionado: { opacity: 0.75 },
  deshabilitado: { opacity: 0.45 },
  texto: { fontSize: letra.cuerpo, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
});

export default CustomButton;
