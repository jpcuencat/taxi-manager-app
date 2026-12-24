// src/screens/Auth/RecuperarScreen.tsx
import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Campo, CustomButton, Formulario } from '../../components';
import { useToast } from '../../contexts/ToastContext';
import { useGuardar } from '../../hooks/useGuardar';
import { PropsPantalla } from '../../navigation';
import api from '../../services/api';
import { mensajeDeError } from '../../services/errorHandler';
import { colores, espacio, letra } from '../../theme';

const POR_CORREO = 'Si la cuenta tiene un correo registrado, te llegará un código en unos minutos. Revisa también el correo no deseado. Si no llega, pide un código a un administrador.';
const SIN_CORREO = 'El envío por correo no está disponible. Pide un código a un administrador y escríbelo aquí.';
const YA_TIENE = 'Escribe el código que recibiste por correo o que te dio un administrador.';

const RecuperarScreen: React.FC<PropsPantalla<'Recuperar'>> = ({ route }) => {
  const { showToast } = useToast();
  const { guardar, guardando, errores } = useGuardar('recuperar/confirmar');
  const [usuario, setUsuario] = useState<string>(route.params?.usuario ?? '');
  const [errorUsuario, setErrorUsuario] = useState<{ texto: string } | undefined>();
  const [pidiendo, setPidiendo] = useState<boolean>(false);
  // Con texto, ya se está en el segundo paso
  const [indicacion, setIndicacion] = useState<string | null>(null);
  const [codigo, setCodigo] = useState<string>('');
  const [nueva, setNueva] = useState<string>('');

  const conUsuario = (seguir: () => void) => {
    if (usuario.trim()) seguir();
    else setErrorUsuario({ texto: 'Escribe tu usuario o tu correo.' });
  };

  const pedir = async () => {
    setPidiendo(true);
    try {
      const { data } = await api.post('recuperar/', { usuario: usuario.trim() });
      setIndicacion(data.correo ? POR_CORREO : SIN_CORREO);
    } catch (err) {
      showToast(mensajeDeError(err, 'No se pudo pedir el código. Inténtalo de nuevo.'), 'error');
    } finally {
      setPidiendo(false);
    }
  };

  const confirmar = () => guardar(
    { usuario: usuario.trim(), codigo, nueva },
    {
      codigo: codigo.replace(/\D/g, '').length === 8 ? undefined : 'El código tiene 8 números.',
      nueva: nueva ? undefined : 'Escribe la contraseña nueva.',
    },
    'Contraseña cambiada. Ya puedes entrar.',
  );

  if (!indicacion) {
    return (
      <Formulario boton="Enviarme un código" onGuardar={() => conUsuario(pedir)} guardando={pidiendo}>
        <Text style={styles.texto}>Te enviaremos un código a tu correo para que elijas una contraseña nueva.</Text>
        <Campo
          etiqueta="Usuario o correo" value={usuario} onChangeText={setUsuario} autoCapitalize="none"
          autoCorrect={false} autoComplete="username" error={errorUsuario}
        />
        <CustomButton
          title="Ya tengo un código" onPress={() => conUsuario(() => setIndicacion(YA_TIENE))}
          variant="secondary" icon="key-outline" disabled={pidiendo}
        />
      </Formulario>
    );
  }

  return (
    <Formulario boton="Guardar contraseña" onGuardar={confirmar} guardando={guardando}>
      <Text style={styles.texto} accessibilityLiveRegion="polite">{indicacion}</Text>
      <Campo
        etiqueta="Código" value={codigo} onChangeText={setCodigo} keyboardType="number-pad" maxLength={9}
        autoComplete="one-time-code" textContentType="oneTimeCode" destacado ayuda="Son 8 números." error={errores.codigo}
      />
      <Campo
        etiqueta="Contraseña nueva" value={nueva} onChangeText={setNueva} secureTextEntry autoCapitalize="none"
        autoComplete="new-password" textContentType="newPassword" ayuda="Mínimo 8 caracteres, no solo números."
        error={errores.nueva}
      />
      <CustomButton
        title="Pedir otro código" onPress={() => { setCodigo(''); setIndicacion(null); }}
        variant="secondary" icon="refresh" disabled={guardando}
      />
    </Formulario>
  );
};

const styles = StyleSheet.create({
  texto: { fontSize: letra.cuerpo, lineHeight: 24, color: colores.texto, marginBottom: espacio.xl },
});

export default RecuperarScreen;
