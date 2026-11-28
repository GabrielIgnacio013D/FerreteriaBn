export const UMBRAL_CRITICO = 5;

// Una solicitud cuenta como venta desde que se confirma (ahí se descuenta el stock).
export const ESTADOS_VENTA = ['CONFIRMADA', 'ENVIADA', 'ENTREGADA'];
export const esVenta = (pedido) => ESTADOS_VENTA.includes(pedido.estado);

// Cada producto trae su propio stock crítico; si no lo trae, se usa el umbral general.
export function productosCriticos(productos) {
  return productos.filter((p) => p.stock <= (p.stock_critico ?? UMBRAL_CRITICO));
}

export function ventasTotales(pedidos) {
  return pedidos.filter(esVenta).reduce((total, p) => total + p.total, 0);
}

// Necesita solicitudes con detalle (items), no solo la lista resumida.
export function productosMasVendidos(pedidos) {
  const conteo = {};
  pedidos.filter(esVenta).forEach((p) =>
    (p.items ?? []).forEach((i) => {
      conteo[i.nombre] = (conteo[i.nombre] ?? 0) + i.cantidad;
    })
  );
  return Object.entries(conteo)
    .map(([nombre, cantidad]) => ({ nombre, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad);
}

export function resumenPorCategoria(productos) {
  const resumen = {};
  productos.forEach((p) => {
    if (!resumen[p.categoria]) {
      resumen[p.categoria] = { categoria: p.categoria, productos: 0, stock: 0 };
    }
    resumen[p.categoria].productos += 1;
    resumen[p.categoria].stock += p.stock;
  });
  return Object.values(resumen);
}

export function pedidosDeUsuario(pedidos, usuarioId) {
  return pedidos.filter((p) => p.cliente?.id === Number(usuarioId));
}
