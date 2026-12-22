// config.ts
// Utiliza las variables de entorno definidas en .env
// La IP se configura automáticamente desde el archivo .env
// (usa `npm run change-ip <ip>` para cambiarla y reinicia Metro)
// En producción usa EXPO_PUBLIC_API_SCHEME=https: por http viajan sin cifrar las contraseñas
const API_SCHEME = process.env.EXPO_PUBLIC_API_SCHEME || 'http';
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
  },
  
  // Configuración de debug
  DEBUG_MODE: process.env.EXPO_PUBLIC_DEBUG_MODE === 'true' || __DEV__,
  
  // Timeouts
  API_TIMEOUT: 10000, // 10 segundos
  
  // Otras configuraciones
  MAX_RETRY_ATTEMPTS: 3,
};
