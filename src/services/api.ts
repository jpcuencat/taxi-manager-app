// src/services/api.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CONFIG } from '../utils/config'; // Asegúrate que la ruta sea correcta

// Callback para notificar cuando se requiere logout automático
let onUnauthorized: (() => void) | null = null;

export const setUnauthorizedCallback = (callback: () => void) => {
  onUnauthorized = callback;
};

export const clearUnauthorizedCallback = () => {
  onUnauthorized = null;
};

const api = axios.create({
  baseURL: CONFIG.API_BASE_URL,
  timeout: CONFIG.API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para añadir el token de acceso a cada solicitud
api.interceptors.request.use(
  async (config) => {
    try {
      const accessToken = await AsyncStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    } catch (error) {
      console.error('Error getting access token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar la expiración del token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Si el error es 401 (Unauthorized) y no es la solicitud de token o refresh token,
    // y no hemos reintentado ya esta solicitud
    if (error.response?.status === 401 && !originalRequest._retry &&
        originalRequest.url !== 'token/' && originalRequest.url !== 'token/refresh/') {
      originalRequest._retry = true; // Marca que hemos intentado refrescar el token

      try {
        const refreshToken = await AsyncStorage.getItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
        if (!refreshToken) {
          // Sin refresh token la sesión no se puede recuperar: limpiarla y avisar
          await AsyncStorage.clear();
          onUnauthorized?.();
          return Promise.reject(error);
        }

        // Solicitar un nuevo token de acceso usando el refresh token
        const response = await axios.post(`${CONFIG.API_BASE_URL}token/refresh/`, {
          refresh: refreshToken,
        });

        const { access: newAccessToken, refresh: newRefreshToken } = response.data;

        await AsyncStorage.setItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN, newAccessToken);
        await AsyncStorage.setItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken || refreshToken); // Guarda el nuevo refresh token si se envía

        // Reintentar la solicitud original con el nuevo token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest); // Usa 'api' para reintentar con el interceptor de request
      } catch (refreshError) {
        // Falló el refresh token o no es válido, eliminar tokens y redirigir al login
        await AsyncStorage.clear();
        
        // Llamar al callback de logout automático si está disponible
        if (onUnauthorized) {
          onUnauthorized();
        }
        
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;