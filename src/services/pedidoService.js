import { api } from './api';

export const ESTADOS = ['PENDIENTE', 'CONFIRMADA', 'ENVIADA', 'ENTREGADA', 'CANCELADA'];

// Mismas transiciones que valida el backend; aquí solo sirven para ofrecer opciones válidas.
export const TRANSICIONES = {
  PENDIENTE: ['CONFIRMADA', 'CANCELADA'],
  CONFIRMADA: ['ENVIADA', 'CANCELADA'],
  ENVIADA: ['ENTREGADA'],
  ENTREGADA: [],
  CANCELADA: [],
};

// El ADMIN recibe todas; el CLIENTE solo las suyas (el filtro lo impone el servidor).
export async function listarPedidos() {
  const respuesta = await api.get('/solicitudes');
  return respuesta.data;
}

export async function obtenerPedido(id) {
  const respuesta = await api.get(`/solicitudes/${id}`);
  return respuesta.data;
}

// Solo se envía qué producto y cuántas unidades: el precio, el total y el dueño los fija el servidor.
export async function crearPedido({ direccion, items }) {
  const dto = {
    direccion,
    items: items.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })),
  };
  const respuesta = await api.post('/solicitudes', dto);
  return respuesta.data;
}

export async function cambiarEstadoPedido(id, estado) {
  const respuesta = await api.patch(`/solicitudes/${id}/estado`, { estado });
  return respuesta.data;
}
