// src/screens/Encargado/AhorroScreen.tsx
// Fondo de ahorro de un encargado: lo ve esa persona y lo gestiona el administrador
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CustomButton, CustomCard, FilaTarjeta, Hoja, Listado, TarjetaRegistro } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useCarga } from '../../hooks/useCarga';
import { PropsPantalla } from '../../navigation';
import { MOTIVOS, obtenerFondo, obtenerMovimientos } from '../../services/ahorro';
import api from '../../services/api';
import { mensajeDeError } from '../../services/errorHandler';
import { colores, espacio, letra } from '../../theme';
import type { Retiro } from '../../types';
import { formatFecha, formatMonto } from '../../utils/formato';

const AhorroScreen: React.FC<PropsPantalla<'Ahorro'>> = ({ navigation, route }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const esAdmin = user?.rol === 'administrador';
  const encargado = route.params?.encargado ?? user!.id;
  const { datos, ...carga } = useCarga(useCallback(async () => {
    const [fondo, movimientos] = await Promise.all([obtenerFondo(encargado), obtenerMovimientos(encargado)]);
    return { fondo, movimientos };
  }, [encargado]));
  const [aEliminar, setAEliminar] = useState<Retiro | null>(null);
  const [eliminando, setEliminando] = useState<boolean>(false);

  const eliminar = async () => {
    setEliminando(true);
    try {
      await api.delete(`retiros-ahorro/${aEliminar?.id}/`);
      setAEliminar(null);
      showToast('Retiro eliminado');
      carga.cargar();
    } catch (err) {
      showToast(mensajeDeError(err, 'No se pudo eliminar. Inténtalo de nuevo.'), 'error');
    } finally {
      setEliminando(false);
    }
  };

  const fondo = datos?.fondo;
  const hayDisponible = Number(fondo?.disponible) > 0;
  const accion = esAdmin
    ? hayDisponible && fondo && {
      onAgregar: () => navigation.navigate('RetiroForm', {
        encargado, nombre: route.params?.nombre ?? '', disponible: fondo.disponible,
      }),
      etiquetaAgregar: 'Registrar retiro',
    }
    : { onAgregar: () => navigation.navigate('CreateIngreso', { tipo: 'ahorro' }), etiquetaAgregar: 'Registrar ahorro' };

  return (
    <>
      <Listado
        listado={{ ...carga, datos: datos?.movimientos ?? null }}
        idDe={(m) => (m.clase === 'retiro' ? `r${m.retiro.id}` : `a${m.registro.id}`)}
        encabezado={fondo && (
          <View style={styles.resumen}>
            <Text style={styles.etiqueta}>Ahorro acumulado</Text>
            <Text style={styles.cifra} adjustsFontSizeToFit numberOfLines={1}>{formatMonto(fondo.acumulado)}</Text>
            {Number(fondo.sin_revisar) > 0 && (
              <Text style={styles.nota}>
                Incluye {formatMonto(fondo.sin_revisar)} sin revisar. Disponible para retirar: {formatMonto(fondo.disponible)}.
              </Text>
            )}
          </View>
        )}
        vacio={{ icono: 'wallet-outline', titulo: 'Aún no hay ahorros' }}
        {...accion}
        renderItem={(m) => (m.clase === 'ahorro' ? <TarjetaRegistro registro={m.registro} mostrarEstado /> : (
          <CustomCard>
            <FilaTarjeta
              icono="arrow-undo-outline"
              titulo={MOTIVOS[m.retiro.motivo]}
              subtitulo={formatFecha(m.retiro.fecha)}
              derecha={<Text style={styles.monto}>{formatMonto(-Number(m.retiro.monto))}</Text>}
            />
            {!!m.retiro.detalle && <Text style={styles.detalle}>{m.retiro.detalle}</Text>}
            {esAdmin && (
              <CustomButton
                title="Eliminar retiro" onPress={() => setAEliminar(m.retiro)} variant="danger" size="small"
                icon="trash-outline" style={styles.eliminar}
              />
            )}
          </CustomCard>
        ))}
      />
      <Hoja visible={!!aEliminar} titulo="¿Eliminar este retiro?" onCerrar={() => setAEliminar(null)}>
        <Text style={styles.pregunta}>
          {aEliminar && `Los ${formatMonto(aEliminar.monto)} volverán al ahorro. Hazlo solo si se registró por error.`}
        </Text>
        <CustomButton title="Eliminar retiro" onPress={eliminar} loading={eliminando} variant="dangerSolid" icon="trash-outline" />
      </Hoja>
    </>
  );
};

const styles = StyleSheet.create({
  resumen: { paddingHorizontal: espacio.l, paddingTop: espacio.l },
  etiqueta: { fontSize: letra.cuerpo, fontWeight: '700', color: colores.texto },
  cifra: { fontSize: letra.cifra, fontWeight: '800', color: colores.texto, marginTop: espacio.xs },
  nota: { fontSize: 14, lineHeight: 20, color: colores.textoSuave },
  monto: { fontSize: letra.subtitulo, fontWeight: '800', color: colores.error, fontVariant: ['tabular-nums'] },
  detalle: { fontSize: 15, lineHeight: 21, color: colores.textoSuave, marginTop: espacio.s },
  eliminar: { marginTop: espacio.m },
  pregunta: { fontSize: letra.cuerpo, lineHeight: 24, color: colores.texto, marginBottom: espacio.l },
});

export default AhorroScreen;
