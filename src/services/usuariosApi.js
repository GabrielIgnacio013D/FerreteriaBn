import { api } from './api';

// Todas estas rutas exigen JWT con rol ADMIN (el backend lo comprueba).
export async function listarUsuariosApi() {
  const respuesta = await api.get('/usuarios');
  return respuesta.data;
}

export async function crearUsuarioApi(dto) {
  const respuesta = await api.post('/usuarios', dto);
  return respuesta.data;
}

export async function actualizarUsuarioApi(id, dto) {
  const respuesta = await api.put(`/usuarios/${id}`, dto);
  return respuesta.data;
}

// "Eliminar" desactiva al usuario (204 sin cuerpo)
export async function desactivarUsuarioApi(id) {
  await api.delete(`/usuarios/${id}`);
}
