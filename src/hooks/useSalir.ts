// src/hooks/useSalir.ts
import { useAuth } from '../contexts/AuthContext';
import { irAlLogin } from '../navigation';

export const useSalir = () => {
  const { logout } = useAuth();
  return async () => {
    await logout();
    irAlLogin();
  };
};
