// src/screens/Admin/UsuarioFormScreen.tsx
import React, { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Campo, CustomButton, Formulario, Hoja, Selector } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useGuardar } from '../../hooks/useGuardar';
import { PropsPantalla } from '../../navigation';
import api from '../../services/api';
import { mensajeDeError } from '../../services/errorHandler';
import { colores, espacio, letra } from '../../theme';
import type { Rol } from '../../types';

const ROLES: { valor: Rol; texto: string }[] = [
  { valor: 'encargado', texto: 'Encargado: registra ingresos y gastos' },
  { valor: 'validador', texto: 'Validador: aprueba o rechaza' },
  { valor: 'administrador', texto: 'Administrador: gestiona todo' },
];

const UsuarioFormScreen: React.FC<PropsPantalla<'UsuarioForm'>> = ({ route }) => {
  const usuario = route.params?.usuario;
  const { user } = useAuth();
  const esPropio = !!usuario && usuario.id === user?.id;
  const { guardar, guardando, errores } = useGuardar('usuarios', usuario?.id);

  const [username, setUsername] = useState<string>(usuario?.username ?? '');
  const [nombre, setNombre] = useState<string>(usuario?.first_name ?? '');
  const [apellido, setApellido] = useState<string>(usuario?.last_name ?? '');
  const [email, setEmail] = useState<string>(usuario?.email ?? '');
  const [rol, setRol] = useState<Rol>(usuario?.rol ?? 'encargado');
  const [activo, setActivo] = useState<boolean>(usuario?.is_active ?? true);
  const [password, setPassword] = useState<string>('');

  const { showToast } = useToast();
  const [generando, setGenerando] = useState<boolean>(false);
  const [codigo, setCodigo] = useState<{ codigo: string; horas: number } | null>(null);

  const generarCodigo = async () => {
    setGenerando(true);
    try {
      setCodigo((await api.post(`usuarios/${usuario?.id}/codigo/`)).data);
    } catch (err) {
      showToast(mensajeDeError(err, 'No se pudo generar el código. Inténtalo de nuevo.'), 'error');
    } finally {
      setGenerando(false);
    }
  };

  const enviar = () => guardar(
    {
      username: username.trim(),
      first_name: nombre.trim(),
      last_name: apellido.trim(),
      email: email.trim(),
      // El propio administrador no puede cambiarse el rol ni desactivarse
      ...(!esPropio && { rol, is_active: activo }),
      ...(password && { password }),
    },
    {
      username: username.trim() ? undefined : 'Escribe el nombre de usuario.',
      password: usuario || password ? undefined : 'Escribe una contraseña.',
    },
    usuario ? 'Usuario actualizado' : 'Usuario agregado',
  );

  return (
    <Formulario boton="Guardar usuario" onGuardar={enviar} guardando={guardando}>
      <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} error={errores.first_name} />
      <Campo etiqueta="Apellido" value={apellido} onChangeText={setApellido} error={errores.last_name} />
      <Campo
        etiqueta="Usuario para entrar" value={username} onChangeText={setUsername} autoCapitalize="none"
        autoCorrect={false} ayuda="Sin espacios. Ej: jperez" error={errores.username}
      />
      {!esPropio && <Campo
        etiqueta={usuario ? 'Nueva contraseña (opcional)' : 'Contraseña'} value={password} onChangeText={setPassword}
        secureTextEntry autoCapitalize="none" autoComplete="new-password"
        ayuda={usuario ? 'Déjala vacía para conservar la actual.' : 'Mínimo 8 caracteres, no solo números.'}
        error={errores.password}
      />}
      <Campo
        etiqueta="Correo (opcional)" value={email} onChangeText={setEmail} autoCapitalize="none"
        keyboardType="email-address" ayuda="Aquí llega el código si olvida su contraseña." error={errores.email}
      />
      {!!usuario && !esPropio && (
        <CustomButton
          title="Generar código de recuperación" onPress={generarCodigo} loading={generando}
          variant="secondary" icon="key-outline" style={styles.generar}
        />
      )}
      <Hoja visible={!!codigo} titulo="Código de recuperación" onCerrar={() => setCodigo(null)}>
        <Text style={styles.codigo} selectable>{codigo?.codigo}</Text>
        <Text style={styles.explicacion}>
          Dáselo solo a {usuario?.first_name || usuario?.username}, por teléfono o mensaje. En la pantalla de entrada
          debe tocar «¿Olvidaste tu contraseña?» y luego «Ya tengo un código».
        </Text>
        <Text style={styles.explicacion}>
          Sirve una sola vez y vence en {codigo?.horas} horas. No se volverá a mostrar.
        </Text>
        <CustomButton title="Listo" onPress={() => setCodigo(null)} />
      </Hoja>
      {!esPropio && (
        <>
          <Selector etiqueta="Rol" valor={rol} opciones={ROLES} onCambio={setRol} error={errores.rol} />
          <View style={styles.fila}>
            <View style={styles.textos}>
              <Text style={styles.etiqueta}>Cuenta activa</Text>
              <Text style={styles.ayuda}>Si la desactivas, no podrá entrar.</Text>
            </View>
            <Switch
              value={activo}
              onValueChange={setActivo}
              accessibilityLabel="Cuenta activa"
              trackColor={{ true: colores.exito, false: colores.textoSuave }}
              thumbColor="#fff"
            />
          </View>
        </>
      )}
    </Formulario>
  );
};

const styles = StyleSheet.create({
  generar: { marginBottom: espacio.xl },
  codigo: {
    fontSize: letra.cifra, fontWeight: '800', letterSpacing: 2, color: colores.texto, textAlign: 'center',
    marginVertical: espacio.l,
  },
  explicacion: { fontSize: letra.cuerpo, lineHeight: 24, color: colores.texto, marginBottom: espacio.l },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, minHeight: 52 },
  textos: { flex: 1 },
  etiqueta: { fontSize: letra.cuerpo, fontWeight: '700', color: colores.texto },
  ayuda: { fontSize: 14, color: colores.textoSuave, marginTop: 2 },
});

export default UsuarioFormScreen;
