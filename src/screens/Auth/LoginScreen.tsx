// src/screens/Auth/LoginScreen.tsx
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Campo, CustomButton } from '../../components';
import { useAuth, User } from '../../contexts/AuthContext';
import { INICIO_POR_ROL, PropsPantalla } from '../../navigation';
import { mensajeDeError } from '../../services/errorHandler';
import { colores, espacio, letra, radio, sombra } from '../../theme';
import { CONFIG } from '../../utils/config';

const LoginScreen: React.FC<PropsPantalla<'Login'>> = ({ navigation }) => {
  const { login } = useAuth();
  const { top, bottom } = useSafeAreaInsets();
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [entrando, setEntrando] = useState<boolean>(false);
  const [error, setError] = useState<string | undefined>();
  const [lento, setLento] = useState<boolean>(false);

  useEffect(() => {
    if (!entrando) return;
    const aviso = setTimeout(() => setLento(true), 6000);
    return () => {
      clearTimeout(aviso);
      setLento(false);
    };
  }, [entrando]);

  const entrar = async () => {
    if (!username.trim() || !password) {
      setError('Escribe tu usuario y tu contraseña.');
      return;
    }
    setError(undefined);
    setEntrando(true);
    try {
      const opciones = { baseURL: CONFIG.API_BASE_URL, timeout: CONFIG.API_TIMEOUT };
      const { data: tokens } = await axios.post('token/', { username: username.trim(), password }, opciones);
      const { data: usuario } = await axios.get<User>('usuarios/me/', {
        ...opciones,
        headers: { Authorization: `Bearer ${tokens.access}` },
      });
      const inicio = INICIO_POR_ROL[usuario.rol];
      if (!inicio) {
        setError('Tu usuario no tiene un rol válido. Contacta al administrador.');
        return;
      }
      await login(tokens.access, tokens.refresh, usuario);
      navigation.replace(inicio);
    } catch (err: any) {
      setError(err.response?.status === 401
        ? 'Usuario o contraseña incorrectos.'
        : mensajeDeError(err, 'No se pudo iniciar sesión. Inténtalo de nuevo.'));
    } finally {
      setEntrando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.fondo} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={[styles.contenido, { paddingTop: top + espacio.xl, paddingBottom: bottom + espacio.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logo}><Ionicons name="car-sport" size={48} color={colores.tinta} /></View>
        <Text style={styles.titulo} accessibilityRole="header">Taxi Manager</Text>
        <Text style={styles.lema}>Ingresos, gastos y taller de tus taxis</Text>
        <View style={styles.tarjeta}>
          <Campo
            etiqueta="Usuario"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
          />
          <Campo
            etiqueta="Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={entrar}
            error={error}
          />
          <CustomButton title="Entrar" onPress={entrar} loading={entrando} />
          <CustomButton
            title="¿Olvidaste tu contraseña?"
            onPress={() => navigation.navigate('Recuperar', { usuario: username.trim() })}
            variant="secondary"
            size="small"
            disabled={entrando}
            style={styles.olvido}
          />
          {lento && (
            <Text style={styles.aviso} accessibilityLiveRegion="polite">
              El servidor se está activando. Puede tardar un minuto; no cierres la app.
            </Text>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.tinta },
  contenido: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: espacio.l },
  logo: {
    width: 88, height: 88, borderRadius: 28, backgroundColor: colores.primario,
    alignItems: 'center', justifyContent: 'center', marginBottom: espacio.l,
  },
  titulo: { fontSize: letra.cifra, fontWeight: '800', color: colores.sobreTinta },
  lema: {
    fontSize: letra.cuerpo, color: colores.sobreTintaSuave, textAlign: 'center',
    marginTop: espacio.xs, marginBottom: espacio.xxl,
  },
  olvido: { marginTop: espacio.m, borderColor: 'transparent' },
  aviso: { fontSize: letra.cuerpo, color: colores.textoSuave, textAlign: 'center', marginTop: espacio.m },
  tarjeta: {
    width: '100%', maxWidth: 420, backgroundColor: colores.superficie, borderRadius: radio.l,
    padding: espacio.xl, ...sombra,
  },
});

export default LoginScreen;
