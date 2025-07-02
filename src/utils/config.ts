// config.ts
// Utiliza las variables de entorno definidas en .env
// La IP se configura automáticamente desde el archivo .env
// export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://172.17.65.203:8000/api/';
export const API_BASE_URL = 'http://192.168.1.158:8000/api/';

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
