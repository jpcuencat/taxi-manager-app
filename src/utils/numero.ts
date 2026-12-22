// src/utils/numero.ts
/**
 * Convierte texto con coma o punto decimal a número; null si no es válido.
 * "1.500" se rechaza a propósito: podría ser mil quinientos o uno y medio.
 */
export const parseNumero = (texto: string): number | null => {
  const limpio = texto.trim();
  return /^-?\d+([.,]\d{1,2})?$/.test(limpio) ? Number(limpio.replace(',', '.')) : null;
};

/** Valor de la API para editarlo en un campo: "85000.00" -> "85000" */
export const numeroEditable = (valor?: string | null): string => (valor ?? '').replace(/\.00$/, '');

export const AYUDA_NUMERO = 'Escribe solo números, sin separador de miles. Ej: 1500,50';
