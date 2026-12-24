// src/screens/Encargado/CreateIngresoScreen.tsx
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Campo, CampoFecha, Cargando, ErrorCarga, Fondo, Formulario, Pestanas, Selector, Vacio } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useCarga } from '../../hooks/useCarga';
import { useGuardar } from '../../hooks/useGuardar';
import { PropsPantalla } from '../../navigation';
import { obtenerTaxisPropios, opcionesDeTaxi } from '../../services/taxis';
import { colores, espacio, letra } from '../../theme';
import type { TipoIngreso } from '../../types';
import { formatLocalDate, parseLocalDate } from '../../utils/date';
import { AYUDA_NUMERO, numeroEditable, parseNumero } from '../../utils/numero';

const TIPOS_DE_INGRESO = [
  { valor: 'guardia', texto: 'Guardia', icono: 'cash-outline' },
  { valor: 'ahorro', texto: 'Ahorro', icono: 'wallet-outline' },
  { valor: 'subsidio', texto: 'Subsidio', icono: 'business-outline' },
] as const;

const EXPLICACION: Record<TipoIngreso, string> = {
  guardia: 'El pago semanal del taxi.',
  ahorro: 'Tu fondo para cualquier eventualidad. Se te puede devolver.',
  subsidio: 'Dinero que entrega la cooperativa.',
};

const CreateIngresoScreen: React.FC<PropsPantalla<'CreateIngreso'>> = ({ route }) => {
  const original = route.params?.ingreso; // Rechazado que se corrige
  const { user } = useAuth();
  const { guardar, guardando, errores } = useGuardar('ingresos-guardia', original?.id_ingreso_guardia);

  const [taxiId, setTaxiId] = useState<number | null>(original?.id_taxi ?? route.params?.taxiId ?? null);
  const [tipo, setTipo] = useState<TipoIngreso>(original?.tipo ?? route.params?.tipo ?? 'guardia');
  const [fecha, setFecha] = useState<Date>(original ? parseLocalDate(original.fecha_pago) : new Date());
  const [monto, setMonto] = useState<string>(numeroEditable(original?.monto));

  const { datos, error, cargar } = useCarga(useCallback(async () => {
    const propios = await obtenerTaxisPropios(user?.id);
    const opciones = opcionesDeTaxi(propios);
    if (original && !opciones.some((o) => o.valor === original.id_taxi)) {
      opciones.push({ valor: original.id_taxi, texto: original.taxi_placa });
    }
    if (opciones.length === 1) setTaxiId(opciones[0].valor);
    return { opciones, cooperativas: new Map(propios.map((t) => [t.id_taxi, t.cooperativa_nombre])) };
  }, [user?.id, original]));

  const cooperativa = taxiId ? datos?.cooperativas.get(taxiId) : undefined;
  // Al corregir en un taxi que ya no es suyo no se conoce la cooperativa: lo comprueba el servidor
  const faltaCooperativa = tipo === 'subsidio' && cooperativa === null;

  const enviar = () => {
    const importe = parseNumero(monto);
    guardar(
      { tipo, id_taxi: taxiId, fecha_pago: formatLocalDate(fecha), monto: importe },
      {
        id_taxi: !taxiId ? 'Elige el taxi.'
          : faltaCooperativa ? 'Este taxi no tiene cooperativa. Pide a un administrador que la agregue.' : undefined,
        monto: importe === null ? AYUDA_NUMERO : importe <= 0 ? 'Debe ser mayor que cero.' : undefined,
      },
      original ? 'Ingreso corregido y reenviado' : tipo === 'ahorro' ? 'Ahorro registrado' : 'Ingreso registrado',
    );
  };

  if (error) return <Fondo><ErrorCarga mensaje={error} onReintentar={cargar} /></Fondo>;
  if (!datos) return <Fondo><Cargando /></Fondo>;
  if (!datos.opciones.length) {
    return <Fondo><Vacio icono="car-outline" titulo="Aún no tienes taxis" ayuda="Pide a un administrador que te asigne uno." /></Fondo>;
  }
  return (
    <Formulario
      boton={original ? 'Corregir y reenviar' : 'Guardar ingreso'}
      onGuardar={enviar}
      guardando={guardando}
      motivoRechazo={original?.comentarios_verificacion}
    >
      <View style={styles.tipo}>
        <Text style={styles.etiqueta}>Tipo de ingreso</Text>
        <View style={styles.pestanas}><Pestanas opciones={[...TIPOS_DE_INGRESO]} valor={tipo} onCambio={setTipo} /></View>
        <Text style={styles.explicacion} accessibilityLiveRegion="polite">{EXPLICACION[tipo]}</Text>
      </View>
      <Campo
        etiqueta={tipo === 'ahorro' ? '¿Cuánto ahorras?' : '¿Cuánto recibiste?'} prefijo="$" destacado value={monto} onChangeText={setMonto}
        keyboardType="decimal-pad" placeholder="0,00" error={errores.monto}
      />
      <Selector
        etiqueta="Taxi" valor={taxiId} opciones={datos.opciones} onCambio={setTaxiId} placeholder="Elige el taxi"
        ayuda={tipo === 'subsidio' && cooperativa ? `Cooperativa: ${cooperativa}` : undefined} error={errores.id_taxi}
      />
      <CampoFecha etiqueta="Fecha" valor={fecha} onCambio={setFecha} error={errores.fecha_pago} />
    </Formulario>
  );
};

const styles = StyleSheet.create({
  tipo: { marginBottom: espacio.xl },
  etiqueta: { fontSize: letra.cuerpo, fontWeight: '700', color: colores.texto },
  // Las pestañas traen su propio margen lateral
  pestanas: { marginHorizontal: -espacio.l, marginTop: -espacio.s },
  explicacion: { fontSize: 14, color: colores.textoSuave },
});

export default CreateIngresoScreen;
