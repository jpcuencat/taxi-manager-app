// src/screens/Validator/ValidatorDashboard.tsx
import React, { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import {
  Campo, Cargando, CustomButton, ErrorCarga, Fondo, Hoja, Pestanas, Pildoras, Portada, TarjetaRegistro, TIPOS, Vacio,
} from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useCarga } from '../../hooks/useCarga';
import { useSalir } from '../../hooks/useSalir';
import { PropsPantalla } from '../../navigation';
import { mensajeDeError } from '../../services/errorHandler';
import { aprobarRegistro, obtenerPorTipo, rechazarRegistro } from '../../services/verificacion';
import { colores, espacio, letra } from '../../theme';
import type { Registro, TipoRegistro } from '../../types';
import { formatMonto } from '../../utils/formato';

const MOTIVOS = ['Falta la factura', 'Monto incorrecto', 'Fecha incorrecta', 'Taxi equivocado']
  .map((m) => ({ valor: m, texto: m }));

const pedirPendientes = () => obtenerPorTipo('pendiente');

const ValidatorDashboard: React.FC<PropsPantalla<'ValidatorDashboard'>> = ({ navigation }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const salir = useSalir();
  const { datos: pendientes, setDatos, error, refrescando, cargar, refrescar } = useCarga(pedirPendientes);

  const [tipo, setTipo] = useState<TipoRegistro>('ingresos-guardia');
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [aRechazar, setARechazar] = useState<Registro | null>(null);
  const [motivo, setMotivo] = useState<string>('');

  const procesar = async (registro: Registro, accion: () => Promise<unknown>, mensaje: string) => {
    setProcesandoId(registro.id);
    try {
      await accion();
      setDatos((prev) => prev && { ...prev, [registro.tipo]: prev[registro.tipo].filter((r) => r.id !== registro.id) });
      showToast(mensaje);
    } catch (err: any) {
      showToast(mensajeDeError(err, 'No se pudo completar la acción.'), 'error');
      // El registro cambió mientras se revisaba: mostrar la versión actual
      if (err.response?.status === 409) cargar();
    } finally {
      setARechazar(null);
      setProcesandoId(null);
    }
  };

  const contenido = () => {
    if (error) return <ErrorCarga mensaje={error} onReintentar={cargar} />;
    if (!pendientes) return <Cargando />;
    return (
      <FlatList
        data={pendientes[tipo]}
        keyExtractor={(r) => `${tipo}-${r.id}`}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Vacio icono="checkmark-done-circle-outline" titulo="Todo al día" ayuda="No hay nada por revisar aquí." />}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} />}
        renderItem={({ item }) => (
          <TarjetaRegistro registro={item} mostrarEncargado>
            <View style={styles.acciones}>
              <CustomButton
                title="Rechazar"
                variant="danger"
                icon="close"
                size="small"
                style={styles.accion}
                disabled={procesandoId !== null}
                onPress={() => { setMotivo(''); setARechazar(item); }}
              />
              <CustomButton
                title="Aprobar"
                variant="success"
                icon="checkmark"
                size="small"
                style={styles.accion}
                disabled={procesandoId !== null && procesandoId !== item.id}
                loading={procesandoId === item.id && !aRechazar}
                onPress={() => procesar(item, () => aprobarRegistro(item), 'Registro aprobado')}
              />
            </View>
          </TarjetaRegistro>
        )}
      />
    );
  };

  // Un administrador llega desde su panel y vuelve a él; un validador empieza aquí
  const desdeAdmin = navigation.canGoBack();
  return (
    <Fondo>
      <Portada
        saludo={desdeAdmin ? 'Administración' : `Hola, ${user?.first_name || user?.username || 'validador'}`}
        titulo="Por revisar"
        onVolver={desdeAdmin ? navigation.goBack : undefined}
        onSalir={desdeAdmin ? undefined : salir}
        onCuenta={desdeAdmin ? undefined : () => navigation.navigate('MiCuenta')}
      />
      <Pestanas
        opciones={TIPOS.map((t) => ({ ...t, cantidad: pendientes?.[t.valor].length }))}
        valor={tipo}
        onCambio={setTipo}
        disabled={procesandoId !== null}
      />
      <View style={styles.flex}>{contenido()}</View>

      <Hoja visible={!!aRechazar} titulo="¿Por qué lo rechazas?" onCerrar={() => setARechazar(null)}>
        {aRechazar && (
          <Text style={styles.resumen}>{aRechazar.titulo} · {aRechazar.placa} · {formatMonto(aRechazar.monto)}</Text>
        )}
        <View style={styles.motivos}><Pildoras opciones={MOTIVOS} valor={motivo} onCambio={setMotivo} /></View>
        <Campo
          etiqueta="Motivo"
          value={motivo}
          onChangeText={setMotivo}
          multiline
          ayuda="Lo verá quien hizo el registro, para poder corregirlo."
        />
        <CustomButton
          title="Rechazar registro"
          variant="dangerSolid"
          disabled={!motivo.trim()}
          loading={procesandoId !== null}
          onPress={() => aRechazar && procesar(aRechazar, () => rechazarRegistro(aRechazar, motivo.trim()), 'Registro rechazado')}
        />
      </Hoja>
    </Fondo>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  lista: { padding: espacio.l, paddingBottom: espacio.xxl },
  acciones: { flexDirection: 'row', gap: espacio.m, marginTop: espacio.m },
  accion: { flex: 1 },
  resumen: { fontSize: letra.cuerpo, color: colores.textoSuave },
  motivos: { marginHorizontal: -espacio.l, marginBottom: espacio.m },
});

export default ValidatorDashboard;
