import { api } from './api';

// Lectura pública; crear, editar y eliminar exigen JWT con rol ADMIN (lo comprueba el backend).
export async function listarProductos() {
  const respuesta = await api.get('/productos');
  return respuesta.data;
}

export async function obtenerProducto(id) {
  const respuesta = await api.get(`/productos/${id}`);
  return respuesta.data;
}

export async function crearProducto(dto) {
  const respuesta = await api.post('/productos', dto);
  return respuesta.data;
}

export async function actualizarProducto(id, dto) {
  const respuesta = await api.put(`/productos/${id}`, dto);
  return respuesta.data;
}

// Reposición rápida de inventario (pantalla de ítems críticos)
export async function actualizarStock(id, stock) {
  const respuesta = await api.patch(`/productos/${id}/stock`, { stock });
  return respuesta.data;
}

// "Eliminar" desactiva el producto (204 sin cuerpo): sigue existiendo en el historial de solicitudes
export async function eliminarProducto(id) {
  await api.delete(`/productos/${id}`);
}
