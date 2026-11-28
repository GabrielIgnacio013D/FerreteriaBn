import axios from 'axios';
import { leerToken, borrarSesion } from './sesion';

// Una instancia comparte dirección base y tiempo máximo entre todas las solicitudes.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
});

// Antes de cada solicitud: si hay sesión, agrega el JWT en la cabecera Authorization.
api.interceptors.request.use((config) => {
  const token = leerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el servidor responde 401 teniendo una sesión abierta (token vencido o inválido),
// se borra la sesión y se avisa para que la interfaz vuelva al login.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const url = error.config?.url ?? '';
    if (error.response?.status === 401 && leerToken() && !url.includes('/auth/login')) {
      borrarSesion();
      window.dispatchEvent(new Event('sesion-expirada'));
    }
    return Promise.reject(error);
  }
);
