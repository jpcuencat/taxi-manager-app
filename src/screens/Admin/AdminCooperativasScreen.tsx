// src/screens/Admin/AdminCooperativasScreen.tsx
import React from 'react';
import { CustomCard, FilaTarjeta, Listado } from '../../components';
import { useCarga } from '../../hooks/useCarga';
import { PropsPantalla } from '../../navigation';
import { obtenerTodos } from '../../services/paginacion';
import type { Cooperativa } from '../../types';

const pedirCooperativas = () => obtenerTodos<Cooperativa>('cooperativas/');

const AdminCooperativasScreen: React.FC<PropsPantalla<'AdminCooperativas'>> = ({ navigation }) => (
  <Listado
    listado={useCarga(pedirCooperativas)}
    idDe={(c) => c.id}
    vacio={{ icono: 'business-outline', titulo: 'Aún no hay cooperativas', ayuda: 'Agrégalas aquí y luego elige la de cada taxi.' }}
    onAgregar={() => navigation.navigate('CooperativaForm')}
    etiquetaAgregar="Agregar cooperativa"
    renderItem={(c) => (
      <CustomCard onPress={() => navigation.navigate('CooperativaForm', { cooperativa: c })} etiqueta={`Editar ${c.nombre}`}>
        <FilaTarjeta icono="business-outline" titulo={c.nombre} flecha />
      </CustomCard>
    )}
  />
);

export default AdminCooperativasScreen;
