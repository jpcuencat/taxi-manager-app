// Fecha local en formato YYYY-MM-DD. No usar toISOString(): convierte a UTC y,
// en Ecuador/Colombia (UTC-5), devuelve el día siguiente a partir de las 19:00.
export const formatLocalDate = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

// Inversa de formatLocalDate. No usar new Date('YYYY-MM-DD'): lo interpreta como UTC.
export const parseLocalDate = (texto: string): Date => {
  const [year, month, day] = texto.split('-').map(Number);
  return new Date(year, month - 1, day);
};
