// src/hooks/useGuardar.ts
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useToast } from '../contexts/ToastContext';
import api from '../services/api';
import { erroresPorCampo, mensajeDeError } from '../services/errorHandler';

type Validacion = Record<string, string | undefined>;
type Errores = Record<string, { texto: string } | undefined>;

const REVISAR = 'Revisa los campos marcados en rojo.';

const comoErrores = (campos: Validacion): Errores => Object.fromEntries(
  Object.entries(campos).map(([campo, texto]) => [campo, texto ? { texto } : undefined]),
);

/**
 * Guarda un formulario: crea, o actualiza si hay `id`. Los errores se guardan con el
 * nombre del campo en la API, para mostrarlos junto a cada campo.
 */
export const useGuardar = (ruta: string, id?: number) => {
  const navigation = useNavigation();
  const { showToast } = useToast();
  const [guardando, setGuardando] = useState<boolean>(false);
  const [errores, setErrores] = useState<Errores>({});

  const guardar = async (
    datos: object, validacion: Validacion, exito: string, alGuardar?: (respuesta: any) => Promise<void>,
  ) => {
    setErrores(comoErrores(validacion));
    if (Object.values(validacion).some(Boolean)) {
      showToast(REVISAR, 'error');
      return;
    }
    setGuardando(true);
    try {
      const { data } = id ? await api.patch(`${ruta}/${id}/`, datos) : await api.post(`${ruta}/`, datos);
      await alGuardar?.(data);
      showToast(exito);
      navigation.goBack();
    } catch (err) {
      const campos = erroresPorCampo(err);
      setErrores(comoErrores(campos));
      // Si todos los errores se ven junto a su campo, no se repiten en el aviso
      const nombres = Object.keys(campos);
      const todosVisibles = nombres.length > 0 && nombres.every((n) => n in validacion || n in datos);
      showToast(todosVisibles ? REVISAR : mensajeDeError(err, 'No se pudo guardar. Inténtalo de nuevo.'), 'error');
      setGuardando(false);
    }
  };

  return { guardar, guardando, errores };
};
