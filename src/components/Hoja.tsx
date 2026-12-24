// src/components/Hoja.tsx
import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, letra, radio } from '../theme';

interface HojaProps {
  visible: boolean;
  titulo: string;
  onCerrar: () => void;
  children: React.ReactNode;
}

/** Panel que sube desde abajo, para elegir o confirmar sin salir de la pantalla. */
export const Hoja: React.FC<HojaProps> = ({ visible, titulo, onCerrar, children }) => {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="slide" onRequestClose={onCerrar}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.velo} onPress={onCerrar} accessibilityLabel="Cerrar" />
        <View style={[styles.hoja, { paddingBottom: bottom + espacio.l }]}>
          <View style={styles.cabecera}>
            <Text style={styles.titulo} accessibilityRole="header">{titulo}</Text>
            <Pressable onPress={onCerrar} style={styles.cerrar} accessibilityRole="button" accessibilityLabel="Cerrar">
              <Ionicons name="close" size={24} color={colores.texto} />
            </Pressable>
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  velo: { flex: 1, backgroundColor: colores.velo },
  hoja: {
    width: '100%', maxWidth: 640, maxHeight: '80%', alignSelf: 'center', backgroundColor: colores.superficie,
    borderTopLeftRadius: radio.l, borderTopRightRadius: radio.l, padding: espacio.l,
  },
  cabecera: { flexDirection: 'row', alignItems: 'center', marginBottom: espacio.s },
  titulo: { flex: 1, fontSize: letra.titulo, fontWeight: '800', color: colores.texto },
  cerrar: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
