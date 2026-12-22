// src/screens/Admin/AdminDashboard.tsx
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';
import { Cargando, CustomButton, CustomCard, ErrorCarga, Fondo } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { mensajeDeError } from '../../services/errorHandler';

interface Resumen {
  pendientes: number;
  taxis: number;
  usuarios: number;
}

const contar = async (ruta: string, params = {}): Promise<number> =>
  (await api.get(ruta, { params })).data.count;

const AdminDashboard: React.FC<StackScreenProps<RootStackParamList, 'AdminDashboard'>> = ({ navigation }) => {
  const { logout } = useAuth();
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setError(null);
    try {
      const pendiente = { estado_verificacion: 'pendiente' };
      const [ingresos, gastos, mantenimientos, taxis, usuarios] = await Promise.all([
        contar('ingresos-guardia/', pendiente),
        contar('gastos/', pendiente),
        contar('mantenimientos/', pendiente),
        contar('taxis/'),
        contar('usuarios/'),
      ]);
      setResumen({ pendientes: ingresos + gastos + mantenimientos, taxis, usuarios });
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        return;
      }
      setError(mensajeDeError(err, 'No se pudo cargar el resumen.'));
    }
  }, [navigation]);

  useEffect(() => navigation.addListener('focus', cargar), [navigation, cargar]);

  const handleLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const renderOpciones = () => {
    if (error) return <ErrorCarga mensaje={error} onReintentar={cargar} />;
    if (!resumen) return <Cargando />;
    return (
      <>
        <CustomCard style={styles.card} onPress={() => navigation.navigate('ValidatorDashboard')}>
          <CustomCard.Header
            title="Verificar registros"
            subtitle={`${resumen.pendientes} pendientes`}
            icon="checkmark-done"
            iconColor="#28a745"
          />
        </CustomCard>
        <CustomCard style={styles.card} onPress={() => navigation.navigate('AdminTaxis')}>
          <CustomCard.Header title="Taxis" subtitle={`${resumen.taxis} registrados`} icon="car-sport" />
        </CustomCard>
        <CustomCard style={styles.card} onPress={() => navigation.navigate('AdminUsuarios')}>
          <CustomCard.Header
            title="Usuarios"
            subtitle={`${resumen.usuarios} registrados`}
            icon="people"
            iconColor="#6f42c1"
          />
        </CustomCard>
      </>
    );
  };

  return (
    <Fondo>
      <ScrollView contentContainerStyle={styles.contenido}>
        <View style={styles.encabezado}>
          <Text style={styles.title}>Administración</Text>
          <CustomButton title="Cerrar Sesión" onPress={handleLogout} variant="secondary" icon="log-out" size="small" />
        </View>
        {renderOpciones()}
      </ScrollView>
    </Fondo>
  );
};

const styles = StyleSheet.create({
  contenido: { padding: 20, flexGrow: 1 },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#333' },
  card: { marginHorizontal: 0, marginVertical: 8 },
});

export default AdminDashboard;
