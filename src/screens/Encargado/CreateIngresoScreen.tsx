// src/screens/Encargado/CreateIngresoScreen.tsx
import React, { useCallback, useState } from 'react';
import { Campo, CampoFecha, Cargando, ErrorCarga, Fondo, Formulario, Selector, Vacio } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useCarga } from '../../hooks/useCarga';
import { useGuardar } from '../../hooks/useGuardar';
import { PropsPantalla } from '../../navigation';
import { obtenerTaxisPropios, opcionesDeTaxi } from '../../services/taxis';
import { formatLocalDate, parseLocalDate } from '../../utils/date';
import { AYUDA_NUMERO, numeroEditable, parseNumero } from '../../utils/numero';

const CreateIngresoScreen: React.FC<PropsPantalla<'CreateIngreso'>> = ({ route }) => {
  const original = route.params?.ingreso; // Rechazado que se corrige
  const { user } = useAuth();
  const { guardar, guardando, errores } = useGuardar('ingresos-guardia', original?.id_ingreso_guardia);

  const [taxiId, setTaxiId] = useState<number | null>(original?.id_taxi ?? route.params?.taxiId ?? null);
  const [fecha, setFecha] = useState<Date>(original ? parseLocalDate(original.fecha_pago) : new Date());
  const [monto, setMonto] = useState<string>(numeroEditable(original?.monto));

  const { datos: taxis, error, cargar } = useCarga(useCallback(async () => {
    const opciones = opcionesDeTaxi(await obtenerTaxisPropios(user?.id));
    if (original && !opciones.some((o) => o.valor === original.id_taxi)) {
      opciones.push({ valor: original.id_taxi, texto: original.taxi_placa });
    }
    if (opciones.length === 1) setTaxiId(opciones[0].valor);
    return opciones;
  }, [user?.id, original]));

  const enviar = () => {
    const importe = parseNumero(monto);
    guardar(
      { id_taxi: taxiId, fecha_pago: formatLocalDate(fecha), monto: importe },
      {
        id_taxi: taxiId ? undefined : 'Elige el taxi.',
        monto: importe === null ? AYUDA_NUMERO : importe <= 0 ? 'Debe ser mayor que cero.' : undefined,
      },
      original ? 'Ingreso corregido y reenviado' : 'Ingreso registrado',
    );
  };

  if (error) return <Fondo><ErrorCarga mensaje={error} onReintentar={cargar} /></Fondo>;
  if (!taxis) return <Fondo><Cargando /></Fondo>;
  if (!taxis.length) {
    return <Fondo><Vacio icono="car-outline" titulo="Aún no tienes taxis" ayuda="Pide a un administrador que te asigne uno." /></Fondo>;
  }
  return (
    <Formulario
      boton={original ? 'Corregir y reenviar' : 'Guardar ingreso'}
      onGuardar={enviar}
      guardando={guardando}
      motivoRechazo={original?.comentarios_verificacion}
    >
      <Campo
        etiqueta="¿Cuánto recibiste?" prefijo="$" destacado value={monto} onChangeText={setMonto}
        keyboardType="decimal-pad" placeholder="0,00" error={errores.monto}
      />
      <Selector etiqueta="Taxi" valor={taxiId} opciones={taxis} onCambio={setTaxiId} placeholder="Elige el taxi" error={errores.id_taxi} />
      <CampoFecha etiqueta="Fecha" valor={fecha} onCambio={setFecha} error={errores.fecha_pago} />
    </Formulario>
  );
};

export default CreateIngresoScreen;
