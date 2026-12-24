// App.tsx
import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Cargando, Fondo } from './src/components';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { ToastProvider } from './src/contexts/ToastContext';
import { INICIO_POR_ROL, irAlLogin, navigationRef, RootStackParamList } from './src/navigation';
import { clearUnauthorizedCallback, setUnauthorizedCallback } from './src/services/api';
import { colores, letra } from './src/theme';
import AdminAhorrosScreen from './src/screens/Admin/AdminAhorrosScreen';
import AdminCooperativasScreen from './src/screens/Admin/AdminCooperativasScreen';
import AdminDashboard from './src/screens/Admin/AdminDashboard';
import AdminTaxisScreen from './src/screens/Admin/AdminTaxisScreen';
import AdminUsuariosScreen from './src/screens/Admin/AdminUsuariosScreen';
import CooperativaFormScreen from './src/screens/Admin/CooperativaFormScreen';
import RetiroFormScreen from './src/screens/Admin/RetiroFormScreen';
import TaxiFormScreen from './src/screens/Admin/TaxiFormScreen';
import UsuarioFormScreen from './src/screens/Admin/UsuarioFormScreen';
import MiCuentaScreen from './src/screens/Auth/MiCuentaScreen';
import RecuperarScreen from './src/screens/Auth/RecuperarScreen';
import LoginScreen from './src/screens/Auth/LoginScreen';
import AhorroScreen from './src/screens/Encargado/AhorroScreen';
import CreateGastoScreen from './src/screens/Encargado/CreateGastoScreen';
import CreateIngresoScreen from './src/screens/Encargado/CreateIngresoScreen';
import CreateMantenimientoScreen from './src/screens/Encargado/CreateMantenimientoScreen';
import EncargadoDashboard from './src/screens/Encargado/EncargadoDashboard';
import RegistrosScreen from './src/screens/Encargado/RegistrosScreen';
import ValidatorDashboard from './src/screens/Validator/ValidatorDashboard';

const Stack = createStackNavigator<RootStackParamList>();

const opciones = {
  headerStyle: { backgroundColor: colores.tinta },
  headerTintColor: colores.sobreTinta,
  headerTitleStyle: { fontSize: letra.subtitulo, fontWeight: '700' as const },
  headerBackAccessibilityLabel: 'Volver',
  headerBackButtonDisplayMode: 'minimal' as const,
  cardStyle: { flex: 1, backgroundColor: colores.fondo },
};
const sinEncabezado = { headerShown: false };

const Pantallas = () => {
  const { user, isLoading, handleAuthError } = useAuth();

  useEffect(() => {
    // Sesión caducada: limpiar y volver al login desde cualquier pantalla
    setUnauthorizedCallback(() => { handleAuthError().then(irAlLogin); });
    return clearUnauthorizedCallback;
  }, [handleAuthError]);

  if (isLoading) return <Fondo><Cargando /></Fondo>;

  return (
    <NavigationContainer ref={navigationRef} documentTitle={{ formatter: () => 'Taxi Manager' }}>
      <Stack.Navigator initialRouteName={(user && INICIO_POR_ROL[user.rol]) ?? 'Login'} screenOptions={opciones}>
        <Stack.Screen name="Login" component={LoginScreen} options={sinEncabezado} />
        <Stack.Screen name="Recuperar" component={RecuperarScreen} options={{ title: 'Recuperar contraseña' }} />
        <Stack.Screen name="MiCuenta" component={MiCuentaScreen} options={{ title: 'Mi cuenta' }} />
        <Stack.Screen name="EncargadoDashboard" component={EncargadoDashboard} options={sinEncabezado} />
        <Stack.Screen
          name="Registros"
          component={RegistrosScreen}
          options={({ route }) => ({ title: route.params?.placa ? `Taxi ${route.params.placa}` : 'Mis registros' })}
        />
        <Stack.Screen
          name="CreateIngreso"
          component={CreateIngresoScreen}
          options={({ route }) => ({ title: route.params?.ingreso ? 'Corregir ingreso' : 'Nuevo ingreso' })}
        />
        <Stack.Screen
          name="CreateGasto"
          component={CreateGastoScreen}
          options={({ route }) => ({ title: route.params?.gasto ? 'Corregir gasto' : 'Nuevo gasto' })}
        />
        <Stack.Screen
          name="CreateMantenimiento"
          component={CreateMantenimientoScreen}
          options={({ route }) => ({ title: route.params?.mantenimiento ? 'Corregir mantenimiento' : 'Nuevo mantenimiento' })}
        />
        <Stack.Screen name="ValidatorDashboard" component={ValidatorDashboard} options={sinEncabezado} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} options={sinEncabezado} />
        <Stack.Screen name="AdminTaxis" component={AdminTaxisScreen} options={{ title: 'Taxis' }} />
        <Stack.Screen
          name="TaxiForm"
          component={TaxiFormScreen}
          options={({ route }) => ({ title: route.params?.taxi ? 'Editar taxi' : 'Nuevo taxi' })}
        />
        <Stack.Screen name="AdminCooperativas" component={AdminCooperativasScreen} options={{ title: 'Cooperativas' }} />
        <Stack.Screen
          name="CooperativaForm"
          component={CooperativaFormScreen}
          options={({ route }) => ({ title: route.params?.cooperativa ? 'Editar cooperativa' : 'Nueva cooperativa' })}
        />
        <Stack.Screen name="AdminAhorros" component={AdminAhorrosScreen} options={{ title: 'Ahorros' }} />
        <Stack.Screen
          name="Ahorro"
          component={AhorroScreen}
          options={({ route }) => ({ title: route.params ? `Ahorro de ${route.params.nombre}` : 'Mi ahorro' })}
        />
        <Stack.Screen name="RetiroForm" component={RetiroFormScreen} options={{ title: 'Retirar del ahorro' }} />
        <Stack.Screen name="AdminUsuarios" component={AdminUsuariosScreen} options={{ title: 'Usuarios' }} />
        <Stack.Screen
          name="UsuarioForm"
          component={UsuarioFormScreen}
          options={({ route }) => ({ title: route.params?.usuario ? 'Editar usuario' : 'Nuevo usuario' })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const App = () => (
  <SafeAreaProvider>
    <StatusBar style="light" />
    <AuthProvider>
      <ToastProvider>
        <Pantallas />
      </ToastProvider>
    </AuthProvider>
  </SafeAreaProvider>
);

export default App;
