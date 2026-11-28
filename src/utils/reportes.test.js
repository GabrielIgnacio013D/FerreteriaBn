import { describe, it, expect } from 'vitest'
import {
  productosCriticos,
  ventasTotales,
  productosMasVendidos,
  resumenPorCategoria,
  pedidosDeUsuario,
} from './reportes'

// Solo CONFIRMADA, ENVIADA y ENTREGADA cuentan como venta
const pedidos = [
  {
    id: 1,
    estado: 'CONFIRMADA',
    total: 3000,
    cliente: { id: 10 },
    items: [
      { nombre: 'Martillo', cantidad: 2 },
      { nombre: 'Taladro', cantidad: 1 },
    ],
  },
  {
    id: 2,
    estado: 'ENTREGADA',
    total: 1000,
    cliente: { id: 20 },
    items: [{ nombre: 'Martillo', cantidad: 1 }],
  },
  {
    id: 3,
    estado: 'CANCELADA',
    total: 9000,
    cliente: { id: 10 },
    items: [{ nombre: 'Martillo', cantidad: 9 }],
  },
  {
    id: 4,
    estado: 'PENDIENTE',
    total: 5000,
    cliente: { id: 10 },
    items: [{ nombre: 'Sierra', cantidad: 1 }],
  },
]

describe('reportes', () => {
  it('detecta productos críticos según su stock crítico', () => {
    const productos = [
      { id: 1, stock: 2, stock_critico: 3 },
      { id: 2, stock: 5, stock_critico: 5 },
      { id: 3, stock: 6, stock_critico: 5 },
      { id: 4, stock: 8, stock_critico: 10 },
    ]
    expect(productosCriticos(productos).map((p) => p.id)).toEqual([1, 2, 4])
  })

  it('usa el umbral general (5) si el producto no trae stock crítico', () => {
    const productos = [
      { id: 1, stock: 5 },
      { id: 2, stock: 6 },
    ]
    expect(productosCriticos(productos).map((p) => p.id)).toEqual([1])
  })

  it('suma solo las ventas confirmadas, enviadas o entregadas', () => {
    expect(ventasTotales(pedidos)).toBe(4000)
  })

  it('devuelve 0 de ventas si no hay solicitudes', () => {
    expect(ventasTotales([])).toBe(0)
  })

  it('ordena los productos más vendidos ignorando canceladas y pendientes', () => {
    const lista = productosMasVendidos(pedidos)
    expect(lista[0]).toEqual({ nombre: 'Martillo', cantidad: 3 })
    expect(lista[1]).toEqual({ nombre: 'Taladro', cantidad: 1 })
    expect(lista).toHaveLength(2)
  })

  it('resume productos y stock por categoría', () => {
    const productos = [
      { categoria: 'A', stock: 2 },
      { categoria: 'A', stock: 3 },
      { categoria: 'B', stock: 1 },
    ]
    const resumen = resumenPorCategoria(productos)
    expect(resumen.find((r) => r.categoria === 'A')).toEqual({ categoria: 'A', productos: 2, stock: 5 })
  })

  it('filtra las solicitudes de un usuario por su id', () => {
    const lista = pedidosDeUsuario(pedidos, 10)
    expect(lista.map((p) => p.id)).toEqual([1, 3, 4])
  })

  it('acepta el id del usuario como texto (viene de la URL)', () => {
    const lista = pedidosDeUsuario(pedidos, '20')
    expect(lista.map((p) => p.id)).toEqual([2])
  })
})
