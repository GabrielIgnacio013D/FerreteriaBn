import { api } from './api';

// POST /auth/login -> { accessToken, tokenType, expiresIn }
export async function login(dto) {
  const respuesta = await api.post('/auth/login', dto);
  return respuesta.data;
}

// POST /auth/register -> usuario creado (sin contraseña ni hash)
export async function registrar(dto) {
  const respuesta = await api.post('/auth/register', dto);
  return respuesta.data;
}

// GET /auth/me -> { id, nombre, correo, rol } según el token enviado
export async function obtenerPerfil() {
  const respuesta = await api.get('/auth/me');
  return respuesta.data;
}
