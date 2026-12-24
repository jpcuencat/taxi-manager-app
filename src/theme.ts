// src/theme.ts
// Tokens de diseño. Los pares texto/fondo cumplen contraste 4.5:1 (WCAG AA).
import { Platform } from 'react-native';

export const colores = {
  tinta: '#14213D',
  tintaSuave: '#2B3A5C',
  primario: '#FFC233', // amarillo taxi; siempre con texto en tinta
  primarioPresionado: '#F0B020',
  primarioSuave: '#FFF4D6',
  fondo: '#F5F6FA',
  superficie: '#FFFFFF',
  borde: '#DDE2EC',
  texto: '#14213D',
  textoSuave: '#566079',
  sobreTinta: '#FFFFFF',
  sobreTintaSuave: '#C9D1E3',
  exito: '#15803D',
  exitoSuave: '#DCFCE7',
  error: '#B91C1C',
  errorSuave: '#FEE2E2',
  aviso: '#92400E',
  avisoSuave: '#FEF3C7',
  velo: 'rgba(10, 17, 35, 0.55)',
};

export const espacio = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };
export const radio = { s: 10, m: 14, l: 20, pildora: 999 };
export const letra = { nota: 13, cuerpo: 16, subtitulo: 18, titulo: 22, portada: 28, cifra: 32 };

// En web, el borde de cada campo ya muestra el foco: se quita el recuadro del navegador
export const sinContornoWeb: object = Platform.OS === 'web' ? { outlineStyle: 'none' } : {};

export const sombra = {
  shadowColor: '#14213D',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.07,
  shadowRadius: 8,
  elevation: 2,
};
