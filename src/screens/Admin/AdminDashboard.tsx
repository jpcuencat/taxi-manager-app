// src/screens/Admin/AdminDashboard.tsx
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Cargando, CustomCard, ErrorCarga, FilaTarjeta, Fondo, Pildoras, Portada } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useCarga } from '../../hooks/useCarga';
import { useSalir } from '../../hooks/useSalir';
import { PropsPantalla } from '../../navigation';
import { obtenerResumen, Periodo } from '../../services/resumen';
import { colores, espacio, letra } from '../../theme';
import { formatMonto } from '../../utils/formato';

const PERIODOS: { valor: Periodo; texto: string }[] = [
  { valor: 'todo', texto: 'Todo' },
  { valor: 'mes', texto: 'Este mes' },
  { valor: 'anio', texto: 'Este año' },
];

const Fila: React.FC<{ texto: string; monto: string; negativo?: boolean }> = ({ texto, monto, negativo }) => (
  <View style={styles.fila}>
    <Text style={styles.filaTexto}>{texto}</Text>
    <Text style={[styles.filaMonto, negativo && styles.negativo]}>{monto}</Text>
  </View>
);

/** Lo que resta se muestra con signo menos, salvo si es cero */
const resta = (monto: string) => formatMonto(-Number(monto) || 0);

const AdminDashboard: React.FC<PropsPantalla<'AdminDashboard'>> = ({ navigation }) => {
  const { user } = useAuth();
  const salir = useSalir();
  const [periodo, setPeriodo] = useState<Periodo>('todo');
  const { datos, error, refrescando, cargar, refrescar } = useCarga(useCallback(() => obtenerResumen(periodo), [periodo]));

  const contenido = () => {
    if (error) return <ErrorCarga mensaje={error} onReintentar={cargar} />;
    if (!datos) return <Cargando />;
    const { sin_revisar: sinRevisar } = datos;
    const hayGastos = Number(sinRevisar.gastos) + Number(sinRevisar.mantenimientos);
    const alDia = datos.periodo === periodo;
    return (
      <ScrollView
        contentContainerStyle={styles.contenido}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} />}
      >
        <View style={styles.periodos}><Pildoras opciones={PERIODOS} valor={periodo} onCambio={setPeriodo} /></View>
        <CustomCard>
          <Text style={styles.etiqueta} accessibilityRole="header">Saldo</Text>
          {alDia ? (
            <>
              <Text
                style={[styles.cifra, Number(datos.saldo) < 0 && styles.negativo]}
                adjustsFontSizeToFit
                numberOfLines={1}
              >
                {formatMonto(datos.saldo)}
              </Text>
              {Number(datos.saldo) < 0 && <Text style={styles.nota}>Los gastos y el taller superan a los ingresos.</Text>}
              <View style={styles.detalle}>
                <Fila texto="Guardias" monto={formatMonto(Number(datos.ingresos) - Number(datos.subsidios))} />
                <Fila texto="Subsidios" monto={formatMonto(datos.subsidios)} />
                <Fila texto="Gastos" monto={resta(datos.gastos)} />
                <Fila texto="Taller" monto={resta(datos.mantenimientos)} />
              </View>
              {(Number(sinRevisar.ingresos) > 0 || hayGastos > 0) && (
                <Text style={styles.nota}>
                  Incluye lo que falta revisar: {formatMonto(sinRevisar.ingresos)} de ingresos
                  y {formatMonto(hayGastos)} de gastos y taller. Lo rechazado no cuenta.
                </Text>
              )}
            </>
          ) : <ActivityIndicator style={styles.espera} size="large" color={colores.tinta} />}
        </CustomCard>

        <CustomCard
          onPress={() => navigation.navigate('ValidatorDashboard')}
          etiqueta={`Revisar registros: ${datos.por_revisar} pendientes`}
          style={datos.por_revisar > 0 && styles.destacada}
        >
          <FilaTarjeta
            icono="checkmark-done-outline"
            titulo={datos.por_revisar ? `${datos.por_revisar} por revisar` : 'Todo revisado'}
            subtitulo="Ingresos, gastos y taller"
            flecha
          />
        </CustomCard>
        <CustomCard onPress={() => navigation.navigate('AdminAhorros')} etiqueta={`Ahorro de los encargados: ${formatMonto(datos.ahorro)}`}>
          <FilaTarjeta
            icono="wallet-outline"
            titulo="Ahorro de los encargados"
            subtitulo={`${formatMonto(datos.ahorro)} · No cuenta en el saldo`}
            flecha
          />
        </CustomCard>
        <CustomCard onPress={() => navigation.navigate('AdminTaxis')} etiqueta={`Taxis: ${datos.taxis}`}>
          <FilaTarjeta icono="car-sport-outline" titulo="Taxis" subtitulo={`${datos.taxis} en total`} flecha />
        </CustomCard>
        <CustomCard onPress={() => navigation.navigate('AdminUsuarios')} etiqueta={`Usuarios: ${datos.usuarios}`}>
          <FilaTarjeta icono="people-outline" titulo="Usuarios" subtitulo={`${datos.usuarios} en total`} flecha />
        </CustomCard>
        <CustomCard onPress={() => navigation.navigate('AdminCooperativas')} etiqueta="Cooperativas">
          <FilaTarjeta icono="business-outline" titulo="Cooperativas" subtitulo="A las que pertenecen los taxis" flecha />
        </CustomCard>

        {alDia && datos.por_taxi.length > 0 && (
          <CustomCard>
            <Text style={styles.etiqueta} accessibilityRole="header">Saldo por taxi</Text>
            {datos.por_taxi.map((t) => (
              <Fila key={t.id_taxi} texto={t.placa} monto={formatMonto(t.saldo)} negativo={Number(t.saldo) < 0} />
            ))}
          </CustomCard>
        )}
      </ScrollView>
    );
  };

  return (
    <Fondo>
      <Portada
        saludo={`Hola, ${user?.first_name || user?.username || 'administrador'}`}
        titulo="Resumen"
        onSalir={salir}
        onCuenta={() => navigation.navigate('MiCuenta')}
      />
      {contenido()}
    </Fondo>
  );
};

const styles = StyleSheet.create({
  contenido: { padding: espacio.l },
  periodos: { marginHorizontal: -espacio.l, marginTop: -espacio.s, marginBottom: espacio.s },
  destacada: { borderWidth: 2, borderColor: colores.primario },
  etiqueta: { fontSize: letra.cuerpo, fontWeight: '700', color: colores.texto },
  cifra: { fontSize: letra.cifra, fontWeight: '800', color: colores.texto, marginTop: espacio.xs },
  negativo: { color: colores.error },
  nota: { fontSize: 14, lineHeight: 20, color: colores.textoSuave },
  detalle: { marginVertical: espacio.s },
  espera: { height: 160 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacio.m, minHeight: 40 },
  filaTexto: { flexShrink: 1, fontSize: letra.cuerpo, color: colores.texto },
  filaMonto: { fontSize: letra.cuerpo, fontWeight: '700', color: colores.texto, fontVariant: ['tabular-nums'] },
});

export default AdminDashboard;
