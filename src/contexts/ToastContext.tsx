// src/contexts/ToastContext.tsx
// Avisos globales: siguen visibles aunque se cambie de pantalla.
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, letra, radio } from '../theme';

type Tipo = 'success' | 'error';
interface Aviso { id: number; mensaje: string; tipo: Tipo }

const DURACION = 4000;
const SOBRE_EL_BOTON = 88; // No tapa el botón principal ni el encabezado
const nativo = Platform.OS !== 'web';
const ToastContext = createContext<(mensaje: string, tipo?: Tipo) => void>(() => undefined);

export const useToast = () => ({ showToast: useContext(ToastContext) });

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const visible = useRef(new Animated.Value(0)).current;
  const { bottom } = useSafeAreaInsets();

  const mostrar = useCallback((mensaje: string, tipo: Tipo = 'success') => {
    setAviso({ id: Date.now(), mensaje, tipo });
  }, []);

  useEffect(() => {
    if (!aviso) return undefined;
    visible.setValue(0);
    Animated.timing(visible, { toValue: 1, duration: 220, useNativeDriver: nativo }).start();
    const cierre = setTimeout(() => setAviso(null), DURACION);
    return () => clearTimeout(cierre);
  }, [aviso, visible]);

  const esError = aviso?.tipo === 'error';
  return (
    <ToastContext.Provider value={mostrar}>
      {children}
      {aviso && (
        <Animated.View
          accessibilityLiveRegion="polite"
          style={[
            styles.aviso,
            {
              bottom: bottom + SOBRE_EL_BOTON,
              backgroundColor: esError ? colores.error : colores.exito,
              opacity: visible,
              transform: [{ translateY: visible.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
            },
          ]}
        >
          <Pressable style={styles.contenido} onPress={() => setAviso(null)} accessibilityHint="Toca para cerrar">
            <Ionicons name={esError ? 'alert-circle' : 'checkmark-circle'} size={24} color="#fff" />
            <Text style={styles.texto}>{aviso.mensaje}</Text>
          </Pressable>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
};

const styles = StyleSheet.create({
  aviso: { position: 'absolute', left: espacio.l, right: espacio.l, borderRadius: radio.m, zIndex: 1000, elevation: 8 },
  contenido: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, padding: espacio.l },
  texto: { flex: 1, color: '#fff', fontSize: letra.cuerpo, fontWeight: '600' },
});
