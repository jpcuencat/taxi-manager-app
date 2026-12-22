// src/screens/Validator/ValidatorDashboard.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, StyleSheet, FlatList, ActivityIndicator, RefreshControl,
  TouchableOpacity, Modal, Image, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';
import { CustomButton, CustomCard, useToast } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import {
  RegistroPendiente, TipoRegistro, aprobarRegistro, obtenerPendientes, rechazarRegistro,
} from '../../services/verificacion';

interface ValidatorDashboardProps {
  navigation: StackNavigationProp<RootStackParamList, 'ValidatorDashboard'>;
}

type Pendientes = Record<TipoRegistro, RegistroPendiente[]>;

const PESTANAS: { tipo: TipoRegistro; titulo: string; icono: keyof typeof Ionicons.glyphMap }[] = [
  { tipo: 'ingresos-guardia', titulo: 'Ingresos', icono: 'cash' },
  { tipo: 'gastos', titulo: 'Gastos', icono: 'receipt' },
  { tipo: 'mantenimientos', titulo: 'Mantenim.', icono: 'construct' },
];

const ValidatorDashboard: React.FC<ValidatorDashboardProps> = ({ navigation }) => {
  const { logout } = useAuth();
  const { showToast, ToastContainer } = useToast();

  const [tipo, setTipo] = useState<TipoRegistro>('ingresos-guardia');
  const [pendientes, setPendientes] = useState<Pendientes | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [aRechazar, setARechazar] = useState<RegistroPendiente | null>(null);
  const [motivo, setMotivo] = useState<string>('');
  const [facturaUrl, setFacturaUrl] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setError(null);
    try {
      const [ingresos, gastos, mantenimientos] = await Promise.all([
        obtenerPendientes('ingresos-guardia'),
        obtenerPendientes('gastos'),
        obtenerPendientes('mantenimientos'),
      ]);
      setPendientes({ 'ingresos-guardia': ingresos, gastos, mantenimientos });
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        return;
      }
      setError('No se pudieron cargar los pendientes. Por favor, inténtalo de nuevo.');
    } finally {
      setRefreshing(false);
    }
  }, [navigation]);

  useEffect(() => navigation.addListener('focus', cargar), [navigation, cargar]);

  const handleLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const procesar = async (registro: RegistroPendiente, accion: () => Promise<unknown>, mensaje: string) => {
    setProcesandoId(registro.id);
    try {
      await accion();
      setPendientes((prev) => prev && {
        ...prev,
        [tipo]: prev[tipo].filter((r) => r.id !== registro.id),
      });
      setARechazar(null);
      showToast(mensaje, 'success');
    } catch (err: any) {
      if (err.response?.status === 401) {
        setARechazar(null);
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        return;
      }
      setARechazar(null);
      showToast(err.response?.data?.detail || 'No se pudo completar la acción.', 'error');
      // El registro cambió mientras se revisaba: mostrar la versión actual
      if (err.response?.status === 409) cargar();
    } finally {
      setProcesandoId(null);
    }
  };

  const abrirRechazo = (registro: RegistroPendiente) => {
    setMotivo('');
    setARechazar(registro);
  };

  const renderItem = ({ item }: { item: RegistroPendiente }) => (
    <CustomCard style={styles.card}>
      <CustomCard.Header
        title={item.titulo}
        subtitle={`Taxi: ${item.placa}`}
        icon="car"
        rightElement={<Text style={styles.monto}>${item.monto}</Text>}
      />
      <CustomCard.Content>
        <Text style={styles.texto}>Fecha: {item.fecha}</Text>
        <Text style={styles.texto}>Registrado por: {item.encargado}</Text>
        {item.detalle && <Text style={styles.texto}>{item.detalle}</Text>}
        {item.facturaUrl && (
          <TouchableOpacity style={styles.facturaLink} onPress={() => setFacturaUrl(item.facturaUrl)}>
            <Ionicons name="document-attach" size={18} color="#007bff" />
            <Text style={styles.facturaTexto}>Ver factura</Text>
          </TouchableOpacity>
        )}
        <View style={styles.acciones}>
          <CustomButton
            title="Rechazar"
            onPress={() => abrirRechazo(item)}
            variant="danger"
            icon="close"
            size="small"
            style={styles.accion}
            disabled={procesandoId !== null}
          />
          <CustomButton
            title="Aprobar"
            onPress={() => procesar(item, () => aprobarRegistro(tipo, item), 'Registro aprobado')}
            variant="success"
            icon="checkmark"
            size="small"
            style={styles.accion}
            disabled={procesandoId !== null}
          />
        </View>
      </CustomCard.Content>
    </CustomCard>
  );

  const renderContenido = () => {
    if (error) {
      return (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <CustomButton title="Reintentar" onPress={cargar} icon="refresh" />
        </View>
      );
    }
    if (!pendientes) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007bff" />
          <Text>Cargando pendientes...</Text>
        </View>
      );
    }
    return (
      <FlatList
        data={pendientes[tipo]}
        keyExtractor={(item) => `${tipo}-${item.id}`}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.emptyText}>No hay registros pendientes.</Text>}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />
        }
      />
    );
  };

  return (
    <LinearGradient
      colors={['#f3e7e9', '#e3eeff']}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={styles.container}
    >
      {/* Como función y no <ToastContainer />: así no se remonta en cada render y el aviso se cierra a tiempo */}
      {ToastContainer()}
      <View style={styles.encabezado}>
        <Text style={styles.title}>Pendientes</Text>
        {/* Si se abrió desde Administración, se vuelve con la flecha del encabezado */}
        {!navigation.canGoBack() && (
          <CustomButton title="Cerrar Sesión" onPress={handleLogout} variant="secondary" icon="log-out" size="small" />
        )}
      </View>

      <View style={styles.pestanas}>
        {PESTANAS.map((p) => {
          const activa = p.tipo === tipo;
          return (
            <TouchableOpacity
              key={p.tipo}
              style={[styles.pestana, activa && styles.pestanaActiva]}
              onPress={() => setTipo(p.tipo)}
              disabled={procesandoId !== null}
              accessibilityRole="tab"
              accessibilityState={{ selected: activa }}
            >
              <Ionicons name={p.icono} size={20} color={activa ? '#fff' : '#555'} />
              <Text style={[styles.pestanaTexto, activa && styles.pestanaTextoActivo]}>
                {p.titulo}{pendientes ? ` (${pendientes[p.tipo].length})` : ''}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {renderContenido()}

      <Modal visible={!!aRechazar} transparent animationType="fade" onRequestClose={() => setARechazar(null)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalFondo}
        >
          <View style={styles.modalCaja}>
            <Text style={styles.modalTitulo}>Rechazar registro</Text>
            {aRechazar && (
              <Text style={styles.texto}>{aRechazar.titulo} · {aRechazar.placa} · ${aRechazar.monto}</Text>
            )}
            <TextInput
              style={styles.input}
              placeholder="Motivo del rechazo"
              value={motivo}
              onChangeText={setMotivo}
              multiline
            />
            <View style={styles.acciones}>
              <CustomButton
                title="Cancelar"
                onPress={() => setARechazar(null)}
                variant="secondary"
                size="small"
                style={styles.accion}
                disabled={procesandoId !== null}
              />
              <CustomButton
                title="Rechazar"
                onPress={() => aRechazar && procesar(
                  aRechazar,
                  () => rechazarRegistro(tipo, aRechazar, motivo.trim()),
                  'Registro rechazado',
                )}
                variant="danger"
                size="small"
                style={styles.accion}
                disabled={!motivo.trim()}
                loading={procesandoId !== null}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={!!facturaUrl} transparent animationType="fade" onRequestClose={() => setFacturaUrl(null)}>
        <View style={styles.modalFondo}>
          {facturaUrl && <Image source={{ uri: facturaUrl }} style={styles.factura} resizeMode="contain" />}
          <CustomButton title="Cerrar" onPress={() => setFacturaUrl(null)} icon="close" />
        </View>
      </Modal>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#333' },
  pestanas: { flexDirection: 'row', marginBottom: 10 },
  pestana: {
    flex: 1, alignItems: 'center', paddingVertical: 10, marginHorizontal: 3,
    borderRadius: 8, backgroundColor: '#fff',
  },
  pestanaActiva: { backgroundColor: '#007bff' },
  pestanaTexto: { fontSize: 13, color: '#555', marginTop: 3 },
  pestanaTextoActivo: { color: '#fff', fontWeight: 'bold' },
  card: { marginHorizontal: 0, marginVertical: 6 },
  monto: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  texto: { fontSize: 15, color: '#555', marginBottom: 4 },
  facturaLink: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  facturaTexto: { color: '#007bff', fontSize: 15, marginLeft: 6 },
  acciones: { flexDirection: 'row', marginTop: 10 },
  accion: { flex: 1, marginHorizontal: 5 },
  emptyText: { textAlign: 'center', marginTop: 30, fontSize: 16, color: '#777' },
  errorText: { color: '#dc3545', fontSize: 16, marginBottom: 10, textAlign: 'center' },
  modalFondo: {
    flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalCaja: { width: '100%', maxWidth: 420, backgroundColor: '#fff', borderRadius: 10, padding: 20 },
  modalTitulo: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  input: {
    borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, minHeight: 80,
    fontSize: 16, textAlignVertical: 'top', marginTop: 8,
  },
  factura: { width: '100%', height: '80%', marginBottom: 15 },
});

export default ValidatorDashboard;
