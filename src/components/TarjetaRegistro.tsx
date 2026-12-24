// src/components/TarjetaRegistro.tsx
import React, { useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, letra, radio } from '../theme';
import type { Estado, Registro, TipoRegistro } from '../types';
import { formatFecha, formatMonto } from '../utils/formato';
import CustomButton from './CustomButton';
import { CustomCard, FilaTarjeta } from './CustomCard';

type Icono = keyof typeof Ionicons.glyphMap;

export const TIPOS: { valor: TipoRegistro; texto: string; icono: Icono }[] = [
  { valor: 'ingresos-guardia', texto: 'Ingresos', icono: 'cash-outline' },
  { valor: 'gastos', texto: 'Gastos', icono: 'receipt-outline' },
  { valor: 'mantenimientos', texto: 'Taller', icono: 'construct-outline' },
];

const ESTADOS: Record<Estado, { texto: string; icono: Icono; color: string; fondo: string }> = {
  pendiente: { texto: 'En revisión', icono: 'time', color: colores.aviso, fondo: colores.avisoSuave },
  aprobado: { texto: 'Aprobado', icono: 'checkmark-circle', color: colores.exito, fondo: colores.exitoSuave },
  rechazado: { texto: 'Por corregir', icono: 'alert-circle', color: colores.error, fondo: colores.errorSuave },
};

const Insignia: React.FC<{ estado: Estado }> = ({ estado }) => {
  const e = ESTADOS[estado];
  return (
    <View style={[styles.insignia, { backgroundColor: e.fondo }]}>
      <Ionicons name={e.icono} size={16} color={e.color} />
      <Text style={[styles.insigniaTexto, { color: e.color }]}>{e.texto}</Text>
    </View>
  );
};

const VisorFactura: React.FC<{ url: string; onCerrar: () => void }> = ({ url, onCerrar }) => {
  const [estado, setEstado] = useState<'cargando' | 'lista' | 'error'>('cargando');
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onCerrar}>
      <View style={styles.visor}>
        {estado === 'cargando' && <ActivityIndicator size="large" color="#fff" style={StyleSheet.absoluteFill} />}
        {estado === 'error'
          ? <Text style={styles.visorError}>No se pudo cargar la factura.</Text>
          : (
            <Image
              source={{ uri: url }}
              style={styles.visorImagen}
              resizeMode="contain"
              accessibilityLabel="Foto de la factura"
              onLoad={() => setEstado('lista')}
              onError={() => setEstado('error')}
            />
          )}
        <CustomButton title="Cerrar" onPress={onCerrar} icon="close" />
      </View>
    </Modal>
  );
};

interface Props {
  registro: Registro;
  mostrarEstado?: boolean;
  mostrarEncargado?: boolean;
  children?: React.ReactNode;
}

export const TarjetaRegistro: React.FC<Props> = ({ registro: r, mostrarEstado, mostrarEncargado, children }) => {
  const [verFactura, setVerFactura] = useState<boolean>(false);
  return (
    <CustomCard>
      <FilaTarjeta
        icono={TIPOS.find((t) => t.valor === r.tipo)!.icono}
        titulo={r.titulo}
        subtitulo={`${r.placa} · ${formatFecha(r.fecha)}`}
        derecha={<Text style={styles.monto}>{formatMonto(r.monto)}</Text>}
      />
      {mostrarEncargado && <Text style={styles.texto}>Registrado por {r.encargado}</Text>}
      {!!r.detalle && <Text style={styles.texto}>{r.detalle}</Text>}
      <View style={styles.pie}>
        {mostrarEstado && <Insignia estado={r.estado} />}
        {!!r.facturaUrl && (
          <Pressable
            onPress={() => setVerFactura(true)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.factura, pressed && styles.presionada]}
          >
            <Ionicons name="image-outline" size={20} color={colores.tinta} />
            <Text style={styles.facturaTexto}>Ver factura</Text>
          </Pressable>
        )}
      </View>
      {r.estado === 'rechazado' && !!r.motivo && (
        <Text style={styles.motivo}><Text style={styles.negrita}>Motivo: </Text>{r.motivo}</Text>
      )}
      {children}
      {verFactura && r.facturaUrl && <VisorFactura url={r.facturaUrl} onCerrar={() => setVerFactura(false)} />}
    </CustomCard>
  );
};

const styles = StyleSheet.create({
  monto: { fontSize: letra.subtitulo, fontWeight: '800', color: colores.texto, fontVariant: ['tabular-nums'] },
  texto: { fontSize: 15, lineHeight: 21, color: colores.textoSuave, marginTop: espacio.s },
  pie: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: espacio.m, marginTop: espacio.s },
  insignia: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: espacio.m, paddingVertical: 6,
    borderRadius: radio.pildora,
  },
  insigniaTexto: { fontSize: 14, fontWeight: '700' },
  factura: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  facturaTexto: { fontSize: 15, fontWeight: '600', color: colores.tinta, textDecorationLine: 'underline' },
  motivo: {
    fontSize: 15, lineHeight: 21, color: colores.texto, backgroundColor: colores.errorSuave,
    borderRadius: radio.s, padding: espacio.m, marginTop: espacio.m,
  },
  negrita: { fontWeight: '700' },
  presionada: { opacity: 0.7 },
  visor: { flex: 1, padding: espacio.l, paddingVertical: 60, backgroundColor: 'rgba(10, 17, 35, 0.92)' },
  visorImagen: { flex: 1, marginBottom: espacio.l },
  visorError: { flex: 1, color: '#fff', fontSize: letra.cuerpo, textAlign: 'center', textAlignVertical: 'center' },
});
