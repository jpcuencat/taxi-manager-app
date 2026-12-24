// src/screens/Auth/MiCuentaScreen.tsx
import React, { useState } from 'react';
import { Campo, Cargando, CustomCard, ErrorCarga, FilaTarjeta, Fondo, Formulario } from '../../components';
import { useAuth, User } from '../../contexts/AuthContext';
import { useCarga } from '../../hooks/useCarga';
import { useGuardar } from '../../hooks/useGuardar';
import api from '../../services/api';

const pedirCuenta = async () => (await api.get<User>('usuarios/me/')).data;

const MiCuentaScreen: React.FC = () => {
  const { login } = useAuth();
  const { datos: cuenta, error, cargar } = useCarga(pedirCuenta);
  const { guardar, guardando, errores } = useGuardar('usuarios/cambiar-clave');
  const [actual, setActual] = useState<string>('');
  const [nueva, setNueva] = useState<string>('');

  if (error) return <Fondo><ErrorCarga mensaje={error} onReintentar={cargar} /></Fondo>;
  if (!cuenta) return <Fondo><Cargando /></Fondo>;

  const enviar = () => guardar(
    { actual, nueva },
    {
      actual: actual ? undefined : 'Escribe tu contraseña actual.',
      nueva: nueva ? undefined : 'Escribe la contraseña nueva.',
    },
    'Contraseña cambiada',
    // El cambio cierra las demás sesiones; esta sigue con los tokens nuevos
    ({ access, refresh }) => login(access, refresh, cuenta),
  );

  return (
    <Formulario boton="Cambiar contraseña" onGuardar={enviar} guardando={guardando}>
      <CustomCard>
        <FilaTarjeta
          icono="person-outline"
          titulo={`${cuenta.first_name ?? ''} ${cuenta.last_name ?? ''}`.trim() || cuenta.username}
          subtitulo={`Usuario: ${cuenta.username}\nCorreo: ${cuenta.email || 'sin correo. Pide a un administrador que lo agregue'}`}
        />
      </CustomCard>
      <Campo
        etiqueta="Contraseña actual" value={actual} onChangeText={setActual} secureTextEntry autoCapitalize="none"
        autoComplete="current-password" textContentType="password" error={errores.actual}
      />
      <Campo
        etiqueta="Contraseña nueva" value={nueva} onChangeText={setNueva} secureTextEntry autoCapitalize="none"
        autoComplete="new-password" textContentType="newPassword"
        ayuda="Mínimo 8 caracteres, no solo números. Se cerrará la sesión en tus otros dispositivos."
        error={errores.nueva}
      />
    </Formulario>
  );
};

export default MiCuentaScreen;
