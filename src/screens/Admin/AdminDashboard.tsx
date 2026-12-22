// src/screens/Admin/AdminDashboard.tsx
import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text } from 'react-native';
import { Cargando, CustomCard, ErrorCarga, FilaTarjeta, Fondo, Portada } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useCarga } from '../../hooks/useCarga';
import { useSalir } from '../../hooks/useSalir';
import { PropsPantalla } from '../../navigation';
import api from '../../services/api';
import { colores, espacio, letra } from '../../theme';

const contar = async (ruta: string, params = {}): Promise<number> =>
  (await api.get(ruta, { params })).data.count;

const pedirResumen = async () => {
  const pendiente = { estado_verificacion: 'pendiente' };
  const [ingresos, gastos, mantenimientos, taxis, usuarios] = await Promise.all([
    contar('ingresos-guardia/', pendiente),
    contar('gastos/', pendiente),
    contar('mantenimientos/', pendiente),
    contar('taxis/'),
    contar('usuarios/'),
  ]);
  return { pendientes: ingresos + gastos + mantenimientos, taxis, usuarios };
};

const AdminDashboard: React.FC<PropsPantalla<'AdminDashboard'>> = ({ navigation }) => {
  const { user } = useAuth();
  const salir = useSalir();
  const { datos, error, refrescando, cargar, refrescar } = useCarga(pedirResumen);

  const contenido = () => {
    if (error) return <ErrorCarga mensaje={error} onReintentar={cargar} />;
    if (!datos) return <Cargando />;
    return (
      <ScrollView
        contentContainerStyle={styles.contenido}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} />}
      >
        <CustomCard
          onPress={() => navigation.navigate('ValidatorDashboard')}
          etiqueta={`Revisar registros: ${datos.pendientes} pendientes`}
          style={datos.pendientes > 0 && styles.destacada}
        >
          <Text style={styles.cifra}>{datos.pendientes}</Text>
          <FilaTarjeta
            icono="checkmark-done-outline"
            titulo={datos.pendientes ? 'Registros por revisar' : 'Todo revisado'}
            subtitulo="Ingresos, gastos y taller"
            flecha
          />
        </CustomCard>
        <CustomCard onPress={() => navigation.navigate('AdminTaxis')} etiqueta={`Taxis: ${datos.taxis}`}>
          <FilaTarjeta icono="car-sport-outline" titulo="Taxis" subtitulo={`${datos.taxis} en total`} flecha />
        </CustomCard>
        <CustomCard onPress={() => navigation.navigate('AdminUsuarios')} etiqueta={`Usuarios: ${datos.usuarios}`}>
          <FilaTarjeta icono="people-outline" titulo="Usuarios" subtitulo={`${datos.usuarios} en total`} flecha />
        </CustomCard>
      </ScrollView>
    );
  };

  return (
    <Fondo>
      <Portada saludo={`Hola, ${user?.first_name || user?.username || 'administrador'}`} titulo="Administración" onSalir={salir} />
      {contenido()}
    </Fondo>
  );
};

const styles = StyleSheet.create({
  contenido: { padding: espacio.l },
  destacada: { borderWidth: 2, borderColor: colores.primario },
  cifra: { fontSize: letra.cifra, fontWeight: '800', color: colores.texto, marginBottom: espacio.s },
});

export default AdminDashboard;
