// src/screens/Admin/TaxiFormScreen.tsx
import React, { useCallback, useState } from 'react';
import { Campo, Cargando, ErrorCarga, Fondo, Formulario, Selector } from '../../components';
import { useCarga } from '../../hooks/useCarga';
import { useGuardar } from '../../hooks/useGuardar';
import { PropsPantalla } from '../../navigation';
import { obtenerTodos } from '../../services/paginacion';
import type { Cooperativa, Usuario } from '../../types';
import { AYUDA_NUMERO, numeroEditable, parseNumero } from '../../utils/numero';

const TaxiFormScreen: React.FC<PropsPantalla<'TaxiForm'>> = ({ route }) => {
  const taxi = route.params?.taxi;
  const { guardar, guardando, errores } = useGuardar('taxis', taxi?.id_taxi);

  const [placa, setPlaca] = useState<string>(taxi?.placa ?? '');
  const [modelo, setModelo] = useState<string>(taxi?.modelo ?? '');
  const [ano, setAno] = useState<string>(taxi ? String(taxi.ano) : '');
  const [kilometraje, setKilometraje] = useState<string>(taxi ? numeroEditable(taxi.kilometraje_actual) : '0');
  const [encargadoId, setEncargadoId] = useState<number | null>(taxi?.id_encargado_asociado ?? null);

  const [cooperativaId, setCooperativaId] = useState<number | null>(taxi?.cooperativa ?? null);

  const { datos, error, cargar } = useCarga(useCallback(async () => {
    const [usuarios, cooperativas] = await Promise.all([
      obtenerTodos<Usuario>('usuarios/'), obtenerTodos<Cooperativa>('cooperativas/'),
    ]);
    const encargados = usuarios
      .filter((u) => (u.rol === 'encargado' && u.is_active) || u.id === taxi?.id_encargado_asociado)
      .map((u) => ({ valor: u.id, texto: `${u.first_name} ${u.last_name}`.trim() || u.username }));
    return {
      encargados: [{ valor: null, texto: 'Sin asignar' }, ...encargados],
      cooperativas: [{ valor: null, texto: 'Sin cooperativa' }, ...cooperativas.map((c) => ({ valor: c.id, texto: c.nombre }))],
    };
  }, [taxi]));

  const enviar = () => {
    const km = parseNumero(kilometraje);
    const placaLimpia = placa.toUpperCase().replace(/[\s-]/g, '');
    guardar(
      {
        placa: placaLimpia,
        modelo: modelo.trim(),
        ano: Number(ano),
        kilometraje_actual: km,
        id_encargado_asociado: encargadoId,
        cooperativa: cooperativaId,
      },
      {
        placa: /^[A-Z]{3}\d{3,4}$/.test(placaLimpia) ? undefined : 'Usa 3 letras y 3 o 4 números. Ej: ABC1234',
        modelo: modelo.trim() ? undefined : 'Escribe el modelo.',
        ano: /^\d{4}$/.test(ano.trim()) ? undefined : 'Escribe el año con 4 números.',
        kilometraje_actual: km === null ? AYUDA_NUMERO : undefined,
      },
      taxi ? 'Taxi actualizado' : 'Taxi agregado',
    );
  };

  if (error) return <Fondo><ErrorCarga mensaje={error} onReintentar={cargar} /></Fondo>;
  if (!datos) return <Fondo><Cargando /></Fondo>;
  return (
    <Formulario boton="Guardar taxi" onGuardar={enviar} guardando={guardando}>
      <Campo
        etiqueta="Placa" value={placa} onChangeText={setPlaca} autoCapitalize="characters" autoCorrect={false}
        placeholder="Ej: ABC1234" error={errores.placa}
      />
      <Campo etiqueta="Modelo" value={modelo} onChangeText={setModelo} placeholder="Ej: Kia Rio" error={errores.modelo} />
      <Campo etiqueta="Año" value={ano} onChangeText={setAno} keyboardType="number-pad" maxLength={4} placeholder="Ej: 2022" error={errores.ano} />
      <Campo
        etiqueta="Kilometraje" value={kilometraje} onChangeText={setKilometraje} keyboardType="decimal-pad"
        error={errores.kilometraje_actual}
      />
      <Selector
        etiqueta="Encargado" valor={encargadoId} opciones={datos.encargados} onCambio={setEncargadoId}
        ayuda="Solo esta persona podrá registrar movimientos del taxi." error={errores.id_encargado_asociado}
      />
      <Selector
        etiqueta="Cooperativa" valor={cooperativaId} opciones={datos.cooperativas} onCambio={setCooperativaId}
        ayuda={datos.cooperativas.length > 1 ? 'Necesaria para registrar subsidios.' : 'Primero agrega una en Resumen > Cooperativas.'}
        error={errores.cooperativa}
      />
    </Formulario>
  );
};

export default TaxiFormScreen;
