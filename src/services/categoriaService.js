import { api } from './api';

// Lectura pública; escritura solo ADMIN. Cada categoría trae "productos" (cantidad de activos).
export async function listarCategorias() {
  const respuesta = await api.get('/categorias');
  return respuesta.data;
}

export async function crearCategoria(dto) {
  const respuesta = await api.post('/categorias', dto);
  return respuesta.data;
}

export async function actualizarCategoria(id, dto) {
  const respuesta = await api.put(`/categorias/${id}`, dto);
  return respuesta.data;
}

// El backend responde 409 si la categoría todavía tiene productos
export async function eliminarCategoria(id) {
  await api.delete(`/categorias/${id}`);
}
