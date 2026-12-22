// config.ts
// Utiliza las variables de entorno definidas en .env
// La IP se configura automáticamente desde el archivo .env
// (usa `npm run change-ip <ip>` para cambiarla y reinicia Metro)
// http solo se admite en desarrollo: sin cifrar viajarían las contraseñas y los tokens
const API_SCHEME = process.env.EXPO_PUBLIC_API_SCHEME || (__DEV__ ? 'http' : 'https');
if (!__DEV__ && API_SCHEME !== 'https') {
  throw new Error('En producción la API debe usar https (EXPO_PUBLIC_API_SCHEME).');
}
const API_HOST = process.env.EXPO_PUBLIC_API_HOST || 'localhost';
const API_PORT = process.env.EXPO_PUBLIC_API_PORT || '8000';
export const API_BASE_URL = `${API_SCHEME}://${API_HOST}:${API_PORT}/api/`;

// Configuración completa de la aplicación
export const CONFIG = {
  // URLs de la API
  API_BASE_URL,
  
  // Claves para AsyncStorage
  STORAGE_KEYS: {
    ACCESS_TOKEN: 'accessToken',
    REFRESH_TOKEN: 'refreshToken',
    USER_ID: 'userId',
    USER_ROLE: 'userRole',
    USER_NAME: 'userName',
  },
  
  // Configuración de debug
  DEBUG_MODE: process.env.EXPO_PUBLIC_DEBUG_MODE === 'true' || __DEV__,
  
  // Timeouts
  API_TIMEOUT: __DEV__ ? 10000 : 75000, // El servidor publicado puede tardar un minuto en despertar
  
  // Otras configuraciones
  MAX_RETRY_ATTEMPTS: 3,
};
