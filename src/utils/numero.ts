/** Convierte texto con coma o punto decimal a número; null si no es un número. */
export const parseNumero = (texto: string): number | null => {
  const limpio = texto.trim().replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(limpio) ? Number(limpio) : null;
};
