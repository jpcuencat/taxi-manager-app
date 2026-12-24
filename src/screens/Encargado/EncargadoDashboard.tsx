// src/screens/Encargado/EncargadoDashboard.tsx
import React, { useCallback } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cargando, CustomCard, ErrorCarga, FilaTarjeta, Fondo, Portada, Vacio } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useCarga } from '../../hooks/useCarga';
import { useSalir } from '../../hooks/useSalir';
import { PropsPantalla } from '../../navigation';
import { obtenerFondo } from '../../services/ahorro';
import { obtenerTaxisPropios } from '../../services/taxis';
import { obtenerPorTipo } from '../../services/verificacion';
import { colores, espacio, letra, radio, sombra } from '../../theme';
import { formatKm, formatMonto } from '../../utils/formato';

const ACCIONES = [
  { ruta: 'CreateIngreso', texto: 'Ingreso', icono: 'cash-outline' },
  { ruta: 'CreateGasto', texto: 'Gasto', icono: 'receipt-outline' },
  { ruta: 'CreateMantenimiento', texto: 'Taller', icono: 'construct-outline' },
] as const;

const EncargadoDashboard: React.FC<PropsPantalla<'EncargadoDashboard'>> = ({ navigation }) => {
  const { user } = useAuth();
  const salir = useSalir();
  const carga = useCarga(useCallback(async () => {
    const [taxis, rechazados, fondo] = await Promise.all([
      obtenerTaxisPropios(user?.id), obtenerPorTipo('rechazado'), obtenerFondo(user!.id),
    ]);
    return { taxis, ahorro: formatMonto(fondo.acumulado), porCorregir: Object.values(rechazados).flat().filter((r) => r.encargadoId === user?.id) };
  }, [user?.id]));

  const contenido = () => {
    if (carga.error) return <ErrorCarga mensaje={carga.error} onReintentar={carga.cargar} />;
    if (!carga.datos) return <Cargando />;
    const { taxis, ahorro, porCorregir } = carga.datos;
    return (
      <ScrollView
        contentContainerStyle={styles.contenido}
        refreshControl={<RefreshControl refreshing={carga.refrescando} onRefresh={carga.refrescar} />}
      >
        {porCorregir.length > 0 && (
          <Pressable
            onPress={() => navigation.navigate('Registros', { tipo: porCorregir[0].tipo, estado: 'rechazado' })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.aviso, pressed && styles.presionado]}
          >
            <Ionicons name="alert-circle" size={26} color={colores.error} />
            <Text style={styles.avisoTexto}>
              {porCorregir.length === 1 ? 'Tienes 1 registro por corregir' : `Tienes ${porCorregir.length} registros por corregir`}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={colores.error} />
          </Pressable>
        )}

        {taxis.length > 0 && (
          <>
            <Text style={styles.seccion} accessibilityRole="header">Registrar</Text>
            <View style={styles.acciones}>
              {ACCIONES.map((a) => (
                <Pressable
                  key={a.ruta}
                  onPress={() => navigation.navigate(a.ruta)}
                  accessibilityRole="button"
                  accessibilityLabel={`Registrar ${a.texto.toLowerCase()}`}
                  style={({ pressed }) => [styles.accion, pressed && styles.presionado]}
                >
                  <Ionicons name={a.icono} size={30} color={colores.tinta} />
                  <Text style={styles.accionTexto}>{a.texto}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        <CustomCard onPress={() => navigation.navigate('Registros')} etiqueta="Ver mis registros">
          <FilaTarjeta icono="list-outline" titulo="Mis registros" subtitulo="Revisa qué está aprobado o en revisión" flecha />
        </CustomCard>

        <CustomCard onPress={() => navigation.navigate('Ahorro')} etiqueta={`Mi ahorro: ${ahorro}`}>
          <FilaTarjeta icono="wallet-outline" titulo="Mi ahorro" subtitulo={ahorro} flecha />
        </CustomCard>

        <Text style={styles.seccion} accessibilityRole="header">Mis taxis</Text>
        {taxis.length === 0 && (
          <Vacio icono="car-outline" titulo="Aún no tienes taxis" ayuda="Pide a un administrador que te asigne uno." />
        )}
        {taxis.map((t) => (
          <CustomCard
            key={t.id_taxi}
            etiqueta={`Ver registros del taxi ${t.placa}`}
            onPress={() => navigation.navigate('Registros', { taxiId: t.id_taxi, placa: t.placa })}
          >
            <FilaTarjeta
              icono="car-sport-outline"
              titulo={t.placa}
              subtitulo={`${t.modelo} ${t.ano} · ${formatKm(t.kilometraje_actual)}`}
              flecha
            />
          </CustomCard>
        ))}
      </ScrollView>
    );
  };

  return (
    <Fondo>
      <Portada
        saludo="Hola,"
        titulo={user?.first_name || user?.username || 'Encargado'}
        onSalir={salir}
        onCuenta={() => navigation.navigate('MiCuenta')}
      />
      {contenido()}
    </Fondo>
  );
};

const styles = StyleSheet.create({
  contenido: { padding: espacio.l, paddingBottom: espacio.xxl },
  seccion: { fontSize: letra.subtitulo, fontWeight: '800', color: colores.texto, marginTop: espacio.s, marginBottom: espacio.m },
  acciones: { flexDirection: 'row', gap: espacio.m, marginBottom: espacio.l },
  accion: {
    flex: 1, minHeight: 104, alignItems: 'center', justifyContent: 'center', gap: espacio.s,
    borderRadius: radio.l, backgroundColor: colores.primario, ...sombra,
  },
  accionTexto: { fontSize: letra.cuerpo, fontWeight: '700', color: colores.tinta },
  aviso: {
    flexDirection: 'row', alignItems: 'center', gap: espacio.m, minHeight: 60, padding: espacio.l,
    marginBottom: espacio.m, borderRadius: radio.l, backgroundColor: colores.errorSuave,
  },
  avisoTexto: { flex: 1, fontSize: letra.cuerpo, fontWeight: '700', color: colores.error },
  presionado: { opacity: 0.75 },
});

export default EncargadoDashboard;
