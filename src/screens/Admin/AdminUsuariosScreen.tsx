// src/screens/Admin/AdminUsuariosScreen.tsx
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';
import { CustomCard, Listado } from '../../components';
import { useListado } from '../../hooks/useListado';

export interface UsuarioAdmin {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  rol: 'administrador' | 'validador' | 'encargado';
  is_active: boolean;
}

const AdminUsuariosScreen: React.FC<StackScreenProps<RootStackParamList, 'AdminUsuarios'>> = ({ navigation }) => {
  const listado = useListado<UsuarioAdmin>(navigation, 'usuarios/');
  return (
    <Listado
      listado={listado}
      idDe={(u) => u.id}
      vacio="No hay usuarios registrados."
      onAgregar={() => navigation.navigate('UsuarioForm')}
      etiquetaAgregar="Agregar usuario"
      renderItem={(u) => (
        <CustomCard style={styles.card} onPress={() => navigation.navigate('UsuarioForm', { usuario: u })}>
          <CustomCard.Header
            title={u.username}
            subtitle={u.rol}
            icon="person"
            iconColor={u.is_active ? '#007bff' : '#999'}
            rightElement={u.is_active ? undefined : <Text style={styles.inactivo}>Inactivo</Text>}
          />
        </CustomCard>
      )}
    />
  );
};

const styles = StyleSheet.create({
  card: { marginHorizontal: 0, marginVertical: 6 },
  inactivo: { color: '#dc3545', fontWeight: 'bold' },
});

export default AdminUsuariosScreen;
