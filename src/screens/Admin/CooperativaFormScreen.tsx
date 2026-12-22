// src/screens/Admin/CooperativaFormScreen.tsx
import React, { useState } from 'react';
import { Campo, Formulario } from '../../components';
import { useGuardar } from '../../hooks/useGuardar';
import { PropsPantalla } from '../../navigation';

const CooperativaFormScreen: React.FC<PropsPantalla<'CooperativaForm'>> = ({ route }) => {
  const cooperativa = route.params?.cooperativa;
  const { guardar, guardando, errores } = useGuardar('cooperativas', cooperativa?.id);
  const [nombre, setNombre] = useState<string>(cooperativa?.nombre ?? '');

  const enviar = () => guardar(
    { nombre: nombre.trim() },
    { nombre: nombre.trim() ? undefined : 'Escribe el nombre.' },
    cooperativa ? 'Cooperativa actualizada' : 'Cooperativa agregada',
  );

  return (
    <Formulario boton="Guardar cooperativa" onGuardar={enviar} guardando={guardando}>
      <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} maxLength={100} error={errores.nombre} />
    </Formulario>
  );
};

export default CooperativaFormScreen;
