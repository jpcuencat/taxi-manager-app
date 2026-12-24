// src/services/errorHandler.ts
// Manejo centralizado de errores

/**
 * Extrae un mensaje legible de un error de la API, incluidos los de validación por campo
 * ({"placa": ["Ya existe..."]}). Si no hay ninguno, devuelve el mensaje por defecto.
 */
export const mensajeDeError = (error: any, porDefecto: string): string => {
  if (error?.request && !error.response) {
    return 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.';
  }
  const data = error?.response?.data;
  if (!data || typeof data !== 'object') return porDefecto;
  if (typeof data.detail === 'string') return data.detail;
  return Object.values(data).flat().filter((m) => typeof m === 'string').join('\n') || porDefecto;
};

/** Errores de validación de la API por campo: {"placa": ["Ya existe"]} -> {placa: "Ya existe"} */
export const erroresPorCampo = (error: any): Record<string, string> => {
  const data = error?.response?.data;
  if (error?.response?.status !== 400 || !data || typeof data !== 'object') return {};
  return Object.fromEntries(Object.entries(data).map(([campo, mensajes]) => [campo, [mensajes].flat().join(' ')]));
};

/**
 * Maneja errores de la API y retorna una respuesta amigable
 */
export const handleApiError = (error: any) => {
  if (error.response) {
    // La solicitud fue realizada y el servidor respondió con un código de estado
    // que esta fuera de los rangos de 2xx
    const { status, data } = error.response;
    console.error(`Error ${status}:`, data);
    if (status >= 400 && status < 500) {
      return data.detail || data.error || 'Ocurrió un error en la solicitud. Por favor, intenta de nuevo.';
    } else if (status >= 500) {
      return 'Error del servidor. Por favor, intenta más tarde.';
    }
  } else if (error.request) {
    // La solicitud fue realizada pero no se recibió respuesta
    console.error('No se recibió respuesta:', error.request);
    return 'No se pudo conectar al servidor. Revisa tu conexión de red.';
  } else {
    // Algo causó un error al configurar la solicitud
    console.error('Error de configuración de la solicitud:', error.message);
    return 'Error en la configuración de la solicitud. Contacta al soporte técnico.';
  }
};

