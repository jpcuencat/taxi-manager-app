// src/screens/Admin/RetiroFormScreen.tsx
import React, { useState } from 'react';
import { Campo, CampoFecha, Formulario, Selector } from '../../components';
import { useGuardar } from '../../hooks/useGuardar';
import { PropsPantalla } from '../../navigation';
import { MOTIVOS } from '../../services/ahorro';
import type { Retiro } from '../../types';
import { formatLocalDate } from '../../utils/date';
import { formatMonto } from '../../utils/formato';
import { AYUDA_NUMERO, parseNumero } from '../../utils/numero';

const RetiroFormScreen: React.FC<PropsPantalla<'RetiroForm'>> = ({ route }) => {
  const { encargado, nombre, disponible } = route.params;
  const { guardar, guardando, errores } = useGuardar('retiros-ahorro');
  const [monto, setMonto] = useState<string>('');
  const [motivo, setMotivo] = useState<Retiro['motivo']>('devolucion');
  const [fecha, setFecha] = useState<Date>(new Date());
  const [detalle, setDetalle] = useState<string>('');
  const esEventualidad = motivo === 'eventualidad';

  const enviar = () => {
    const importe = parseNumero(monto);
    guardar(
      { encargado, motivo, monto: importe, fecha: formatLocalDate(fecha), detalle: detalle.trim() },
      {
        monto: importe === null ? AYUDA_NUMERO
          : importe <= 0 ? 'Debe ser mayor que cero.'
            : importe > Number(disponible) ? `Solo hay ${formatMonto(disponible)} aprobados para retirar.` : undefined,
        detalle: esEventualidad && !detalle.trim() ? 'Explica en qué se usó.' : undefined,
      },
      'Retiro registrado',
    );
  };

  return (
    <Formulario boton="Registrar retiro" onGuardar={enviar} guardando={guardando}>
      <Campo
        etiqueta="¿Cuánto se retira?" prefijo="$" destacado value={monto} onChangeText={setMonto} keyboardType="decimal-pad"
        placeholder="0,00" ayuda={`Del ahorro de ${nombre}. Disponible: ${formatMonto(disponible)}`} error={errores.monto}
      />
      <Selector
        etiqueta="Motivo" valor={motivo} onCambio={setMotivo} error={errores.motivo}
        opciones={(Object.keys(MOTIVOS) as Retiro['motivo'][]).map((m) => ({ valor: m, texto: MOTIVOS[m] }))}
      />
      <CampoFecha etiqueta="Fecha" valor={fecha} onCambio={setFecha} error={errores.fecha} />
      <Campo
        etiqueta={esEventualidad ? '¿En qué se usó?' : 'Detalle (opcional)'} value={detalle} onChangeText={setDetalle}
        multiline placeholder={esEventualidad ? 'Ej: arreglo por un choque' : undefined} error={errores.detalle}
      />
    </Formulario>
  );
};

export default RetiroFormScreen;
