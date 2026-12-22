// src/screens/Encargado/Gastos/GastosScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity, Modal, Image, Dimensions, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { obtenerTodos } from '../../../services/paginacion';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../../App';
import { Ionicons } from '@expo/vector-icons';
import { CustomCard, CustomButton, useToast } from '../../../components';
import { CONFIG } from '../../../utils/config';
import { RouteProp } from '@react-navigation/native';


// Definición de tipos para los datos del gasto
export interface Gasto {
  id_gasto: number;
  id_taxi: number; 
  id_taxi_placa: string;
  concepto: number; 
  concepto_nombre: string; 
  monto: string; 
  fecha_gasto: string; 
  descripcion: string;
  id_encargado_registro: number; 
  id_encargado_registro_username: string; 
  estado_verificacion: string;
  url_factura_adjunta: string | null;
  factura_url_completa: string | null;
  fecha_registro: string;
  fecha_ultima_actualizacion: string;
  comentarios_verificacion: string | null;
  // Nueva relación con ingreso
  id_ingreso_guardia: number | null;
  ingreso_guardia_fecha?: string;
  ingreso_guardia_monto?: string;
}

type GastosScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Gastos'>;
type GastosScreenRouteProp = RouteProp<RootStackParamList, 'Gastos'>;

interface GastosScreenProps {
  navigation: GastosScreenNavigationProp;
  route: GastosScreenRouteProp;
}

const GastosScreen: React.FC<GastosScreenProps> = ({ navigation, route }) => {
  const { taxiId } = route.params || {};
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  
  // Estados para el modal de factura
  const [selectedInvoice, setSelectedInvoice] = useState<string | null>(null);
  const [invoiceModalVisible, setInvoiceModalVisible] = useState<boolean>(false);
  const [imageLoading, setImageLoading] = useState<boolean>(false);
  
  // Hook para toast
  const { showToast, ToastContainer } = useToast();

  const fetchGastos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userId = await AsyncStorage.getItem(CONFIG.STORAGE_KEYS.USER_ID);
      const todos = await obtenerTodos<Gasto>('gastos/');

      // Solo los del encargado logueado y, opcionalmente, los de un taxi específico
      setGastos(todos.filter((gasto) =>
        gasto.id_encargado_registro === parseInt(userId || '0') &&
        (!taxiId || gasto.id_taxi === taxiId)
      ));
    } catch (err: any) {
      console.error('Error al cargar gastos:', err.response?.data || err.message);
      setError('No se pudieron cargar los gastos. Por favor, inténtalo de nuevo.');
      if (err.response?.status === 401) {
        Alert.alert('Sesión expirada', 'Por favor, inicia sesión de nuevo.');
        await AsyncStorage.clear();
        navigation.replace('Login');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigation, taxiId]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchGastos();
    });
    return unsubscribe;
  }, [navigation, fetchGastos]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchGastos();
  }, [fetchGastos]);

  // Función para abrir el modal de factura
  const openInvoiceModal = (invoiceUrl: string) => {
    setSelectedInvoice(invoiceUrl);
    setInvoiceModalVisible(true);
    setImageLoading(true);
  };

  // Función para cerrar el modal de factura
  const closeInvoiceModal = () => {
    setInvoiceModalVisible(false);
    setSelectedInvoice(null);
    setImageLoading(false);
  };

  // Función para verificar si un gasto tiene factura
  const hasInvoice = (gasto: Gasto) => {
    return gasto.url_factura_adjunta && gasto.url_factura_adjunta.trim() !== '';
  };

  const renderGastoItem = ({ item }: { item: Gasto }) => (
    <CustomCard
      style={styles.gastoCard}
      onPress={() => Alert.alert('Detalles del Gasto',
        `Gasto ID: ${item.id_gasto}\n` +
        `Taxi: ${item.id_taxi_placa}\n` +
        `Concepto: ${item.concepto_nombre}\n` +
        `Monto: $${item.monto}\n` +
        `Fecha: ${item.fecha_gasto}\n` +
        `Registrado por: ${item.id_encargado_registro_username}\n` +
        `Descripción: ${item.descripcion || 'N/A'}`
      )}
    >
      <CustomCard.Header
        title={item.concepto_nombre}
        subtitle={`Taxi: ${item.id_taxi_placa}`}
        icon="car"
        iconColor="#007bff"
        rightElement={
          hasInvoice(item) ? (
            <TouchableOpacity
              style={styles.invoiceIcon}
              onPress={() => openInvoiceModal(item.url_factura_adjunta!)}
            >
              <Ionicons name="search" size={24} color="#007bff" />
            </TouchableOpacity>
          ) : null
        }
      />
      <CustomCard.Content>
        <Text style={styles.itemText}>Monto: ${item.monto}</Text>
        <Text style={styles.itemText}>Fecha: {item.fecha_gasto}</Text>
        {item.id_ingreso_guardia && (
          <Text style={styles.itemText}>Relacionado con ingreso #{item.id_ingreso_guardia}</Text>
        )}
        {item.ingreso_guardia_fecha && (
          <Text style={styles.itemTextSubtle}>Ingreso del: {item.ingreso_guardia_fecha}</Text>
        )}
        <Text style={[
          styles.itemStatus, 
          { color: 
            item.estado_verificacion === 'aprobado' ? '#28a745' : 
            item.estado_verificacion === 'rechazado' ? '#dc3545' : 
            '#ffc107' 
          }
        ]}>
          Estado: {item.estado_verificacion}
        </Text>
        {item.estado_verificacion === 'rechazado' && item.comentarios_verificacion && (
          <Text style={styles.motivoRechazo}>Motivo: {item.comentarios_verificacion}</Text>
        )}
        {item.estado_verificacion === 'rechazado' && (
          <CustomButton
            title="Corregir y reenviar"
            onPress={() => navigation.navigate('CreateGasto', { gasto: item })}
            icon="create"
            size="small"
            style={{ marginTop: 10 }}
          />
        )}
      </CustomCard.Content>
    </CustomCard>
  );

  if (loading) {
    return (
      <LinearGradient
        colors={['#f3e7e9', '#e3eeff']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.centered}
      >
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Cargando gastos...</Text>
      </LinearGradient>
    );
  }
  
  if (error) {
    return (
      <LinearGradient
        colors={['#f3e7e9', '#e3eeff']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.centered}
      >
        <Text style={styles.errorText}>{error}</Text>
        <CustomButton 
          title="Reintentar" 
          onPress={fetchGastos} 
          variant="primary"
          icon="refresh"
        />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#f3e7e9', '#e3eeff']}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={styles.container}
    >
      <ToastContainer />
      <Text style={styles.title}>
        {taxiId ? `Gastos Registrados - Taxi ${gastos[0]?.id_taxi_placa || taxiId}` : 'Mis Gastos Registrados'}
      </Text>
      <FlatList
        data={gastos}
        keyExtractor={(item) => item.id_gasto.toString()}
        renderItem={renderGastoItem}
        ListEmptyComponent={<Text style={styles.emptyText}>No tienes gastos registrados.</Text>}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('CreateGasto')}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
      
      {/* Modal para mostrar la factura */}
      <Modal
        visible={invoiceModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeInvoiceModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={closeInvoiceModal}
            >
              <Ionicons name="close" size={30} color="#fff" />
            </TouchableOpacity>
            
            <ScrollView
              style={styles.modalScrollView}
              contentContainerStyle={styles.modalScrollContent}
              maximumZoomScale={3}
              minimumZoomScale={1}
            >
              {selectedInvoice && (
                <Image
                  source={{ uri: selectedInvoice }}
                  style={styles.invoiceImage}
                  resizeMode="contain"
                  onLoadStart={() => setImageLoading(true)}
                  onLoad={() => setImageLoading(false)}
                  onError={() => {
                    setImageLoading(false);
                    showToast('No se pudo cargar la factura', 'error');
                  }}
                />
              )}
              {imageLoading && (
                <View style={styles.imageLoadingContainer}>
                  <ActivityIndicator size="large" color="#007bff" />
                  <Text style={styles.loadingText}>Cargando factura...</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f2f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  itemStatus: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 5,
  },
  gastoItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  gastoItemContent: {
    flex: 1,
    padding: 15,
  },
  invoiceIcon: {
    padding: 10,
    marginRight: 10,
    backgroundColor: 'rgba(0, 123, 255, 0.1)',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  itemText: {
    fontSize: 16,
    color: '#555',
    marginBottom: 4,
  },
  itemTextSubtle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 4,
    fontStyle: 'italic',
  },
  motivoRechazo: {
    fontSize: 15,
    color: '#dc3545',
    marginTop: 4,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 30,
    fontSize: 16,
    color: '#777',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    marginBottom: 10,
  },
  addButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#dc3545', // Un color diferente para gastos (rojo)
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  // Estilos para el modal de factura
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: Dimensions.get('window').width * 0.95,
    height: Dimensions.get('window').height * 0.85,
    backgroundColor: '#fff',
    borderRadius: 10,
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 5,
  },
  modalScrollView: {
    flex: 1,
    padding: 10,
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  invoiceImage: {
    width: Dimensions.get('window').width * 0.85,
    height: Dimensions.get('window').height * 0.7,
  },
  imageLoadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#007bff',
  },
  gastoCard: {
    marginHorizontal: 0,
    marginVertical: 8,
  },
});

export default GastosScreen;