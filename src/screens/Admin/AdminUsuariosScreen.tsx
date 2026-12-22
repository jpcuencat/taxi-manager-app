// src/screens/Admin/AdminUsuariosScreen.tsx
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { CustomCard, FilaTarjeta, Listado } from '../../components';
import { useCarga } from '../../hooks/useCarga';
import { PropsPantalla } from '../../navigation';
import { obtenerTodos } from '../../services/paginacion';
import { colores } from '../../theme';
import type { Usuario } from '../../types';

const ROL = { administrador: 'Administrador', validador: 'Validador', encargado: 'Encargado' };

const pedirUsuarios = () => obtenerTodos<Usuario>('usuarios/');

const AdminUsuariosScreen: React.FC<PropsPantalla<'AdminUsuarios'>> = ({ navigation }) => (
  <Listado
    listado={useCarga(pedirUsuarios)}
    idDe={(u) => u.id}
    buscarEn={(u) => `${u.first_name} ${u.last_name} ${u.username} ${u.rol}`}
    vacio={{ icono: 'people-outline', titulo: 'Aún no hay usuarios' }}
    onAgregar={() => navigation.navigate('UsuarioForm')}
    etiquetaAgregar="Agregar usuario"
    renderItem={(u) => (
      <CustomCard onPress={() => navigation.navigate('UsuarioForm', { usuario: u })} etiqueta={`Editar usuario ${u.username}`}>
        <FilaTarjeta
          icono="person-outline"
          titulo={`${u.first_name} ${u.last_name}`.trim() || u.username}
          subtitulo={`${ROL[u.rol]} · ${u.username}`}
          derecha={u.is_active ? undefined : <Text style={styles.inactivo}>Inactivo</Text>}
          flecha
        />
      </CustomCard>
    )}
  />
);

const styles = StyleSheet.create({
  inactivo: { color: colores.error, fontWeight: '700', fontSize: 14 },
});

export default AdminUsuariosScreen;
