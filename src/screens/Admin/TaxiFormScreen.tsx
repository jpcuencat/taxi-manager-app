// src/screens/Admin/TaxiFormScreen.tsx
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';
import { Campo, Cargando, CustomButton, ErrorCarga, Fondo, Selector, useToast } from '../../components';
import api from '../../services/api';
import { mensajeDeError } from '../../services/errorHandler';
import { obtenerTodos } from '../../services/paginacion';
import { parseNumero } from '../../utils/numero';
import type { UsuarioAdmin } from './AdminUsuariosScreen';

const SIN_ENCARGADO = 0;

const TaxiFormScreen: React.FC<StackScreenProps<RootStackParamList, 'TaxiForm'>> = ({ navigation, route }) => {
  const taxi = route.params?.taxi;
  const { showToast, ToastContainer } = useToast();

  const [encargados, setEncargados] = useState<{ valor: number; texto: string }[] | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [guardando, setGuardando] = useState<boolean>(false);
  const [placa, setPlaca] = useState<string>(taxi?.placa ?? '');
  const [modelo, setModelo] = useState<string>(taxi?.modelo ?? '');
  const [ano, setAno] = useState<string>(taxi ? String(taxi.ano) : '');
  const [kilometraje, setKilometraje] = useState<string>(taxi?.kilometraje_actual ?? '0');
  const [encargadoId, setEncargadoId] = useState<number>(taxi?.id_encargado_asociado ?? SIN_ENCARGADO);

  const cargar = useCallback(async () => {
    setErrorCarga(null);
    try {
      const usuarios = await obtenerTodos<UsuarioAdmin>('usuarios/');
      setEncargados([
        { valor: SIN_ENCARGADO, texto: 'Sin asignar' },
        ...usuarios
          .filter((u) => (u.rol === 'encargado' && u.is_active) || u.id === taxi?.id_encargado_asociado)
          .map((u) => ({ valor: u.id, texto: `${u.first_name} ${u.last_name}`.trim() || u.username })),
      ]);
    } catch (err) {
      setErrorCarga(mensajeDeError(err, 'No se pudieron cargar los encargados.'));
    }
  }, [taxi]);

  useEffect(() => { cargar(); }, [cargar]);

  const guardar = async () => {
    const km = parseNumero(kilometraje);
    if (!placa.trim() || !modelo.trim() || !/^\d{4}$/.test(ano.trim()) || km === null) {
      showToast('Completa placa, modelo, año y kilometraje.', 'error');
      return;
    }
    const datos = {
      placa: placa.toUpperCase().replace(/[\s-]/g, ''),
      modelo: modelo.trim(),
      ano: Number(ano),
      kilometraje_actual: km,
      id_encargado_asociado: encargadoId === SIN_ENCARGADO ? null : encargadoId,
    };
    setGuardando(true);
    try {
      if (taxi) {
        await api.patch(`taxis/${taxi.id_taxi}/`, datos);
      } else {
        await api.post('taxis/', datos);
      }
      navigation.goBack();
    } catch (err) {
      showToast(mensajeDeError(err, 'No se pudo guardar el taxi.'), 'error');
      setGuardando(false);
    }
  };

  if (errorCarga) return <Fondo><ErrorCarga mensaje={errorCarga} onReintentar={cargar} /></Fondo>;
  if (!encargados) return <Fondo><Cargando /></Fondo>;

  return (
    <Fondo>
      {ToastContainer()}
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Campo etiqueta="Placa" value={placa} onChangeText={setPlaca} autoCapitalize="characters" placeholder="Ej: ABC1234" />
        <Campo etiqueta="Modelo" value={modelo} onChangeText={setModelo} />
        <Campo etiqueta="Año" value={ano} onChangeText={setAno} keyboardType="numeric" />
        <Campo etiqueta="Kilometraje" value={kilometraje} onChangeText={setKilometraje} keyboardType="numeric" />
        <Selector etiqueta="Encargado" valor={encargadoId} opciones={encargados} onCambio={setEncargadoId} />
        <CustomButton title="Guardar" onPress={guardar} loading={guardando} icon="save" />
      </ScrollView>
    </Fondo>
  );
};

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 40 },
});

export default TaxiFormScreen;
