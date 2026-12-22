// src/screens/Admin/UsuarioFormScreen.tsx
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';
import { Campo, CustomButton, Fondo, Selector, useToast } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { mensajeDeError } from '../../services/errorHandler';
import type { UsuarioAdmin } from './AdminUsuariosScreen';

const ROLES: { valor: UsuarioAdmin['rol']; texto: string }[] = [
  { valor: 'encargado', texto: 'Encargado' },
  { valor: 'validador', texto: 'Validador' },
  { valor: 'administrador', texto: 'Administrador' },
];

const UsuarioFormScreen: React.FC<StackScreenProps<RootStackParamList, 'UsuarioForm'>> = ({ navigation, route }) => {
  const usuario = route.params?.usuario;
  const { user } = useAuth();
  const esPropio = !!usuario && usuario.id === user?.id;
  const { showToast, ToastContainer } = useToast();

  const [guardando, setGuardando] = useState<boolean>(false);
  const [username, setUsername] = useState<string>(usuario?.username ?? '');
  const [nombre, setNombre] = useState<string>(usuario?.first_name ?? '');
  const [apellido, setApellido] = useState<string>(usuario?.last_name ?? '');
  const [email, setEmail] = useState<string>(usuario?.email ?? '');
  const [rol, setRol] = useState<UsuarioAdmin['rol']>(usuario?.rol ?? 'encargado');
  const [activo, setActivo] = useState<boolean>(usuario?.is_active ?? true);
  const [password, setPassword] = useState<string>('');

  const guardar = async () => {
    if (!username.trim() || (!usuario && !password)) {
      showToast('El nombre de usuario y la contraseña son obligatorios.', 'error');
      return;
    }
    const datos = {
      username: username.trim(),
      first_name: nombre.trim(),
      last_name: apellido.trim(),
      email: email.trim(),
      // El propio administrador no puede cambiarse el rol ni desactivarse
      ...(!esPropio && { rol, is_active: activo }),
      ...(password && { password }),
    };
    setGuardando(true);
    try {
      if (usuario) {
        await api.patch(`usuarios/${usuario.id}/`, datos);
      } else {
        await api.post('usuarios/', datos);
      }
      navigation.goBack();
    } catch (err) {
      showToast(mensajeDeError(err, 'No se pudo guardar el usuario.'), 'error');
      setGuardando(false);
    }
  };

  return (
    <Fondo>
      {ToastContainer()}
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Campo etiqueta="Nombre de usuario" value={username} onChangeText={setUsername} autoCapitalize="none" />
        <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} />
        <Campo etiqueta="Apellido" value={apellido} onChangeText={setApellido} />
        <Campo etiqueta="Correo" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        {!esPropio && (
          <>
            <Selector etiqueta="Rol" valor={rol} opciones={ROLES} onCambio={setRol} />
            <View style={styles.fila}>
              <Text style={styles.etiqueta}>Cuenta activa</Text>
              <Switch value={activo} onValueChange={setActivo} accessibilityLabel="Cuenta activa" />
            </View>
          </>
        )}
        <Campo
          etiqueta={usuario ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <CustomButton title="Guardar" onPress={guardar} loading={guardando} icon="save" />
      </ScrollView>
    </Fondo>
  );
};

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 40 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  etiqueta: { fontSize: 16, fontWeight: 'bold', color: '#555' },
});

export default UsuarioFormScreen;
