import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  ESTADOS,
  TRANSICIONES,
  listarPedidos,
  obtenerPedido,
  crearPedido,
  cambiarEstadoPedido,
} from './pedidoService'
import { api } from './api'

vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}))

describe('pedidoService', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('crea la solicitud enviando solo producto_id y cantidad', async () => {
    api.post.mockResolvedValue({ data: { id: 7, estado: 'PENDIENTE' } })
    const items = [
      { id: 1, nombre: 'Martillo', precio: 1000, cantidad: 2 },
      { id: 4, nombre: 'Disco', precio: 1290, cantidad: 1 },
    ]
    const solicitud = await crearPedido({ direccion: 'Calle 1', items, total: 3290 })

    // El precio y el total NO viajan: los calcula el servidor desde la base de datos
    expect(api.post).toHaveBeenCalledWith('/solicitudes', {
      direccion: 'Calle 1',
      items: [
        { producto_id: 1, cantidad: 2 },
        { producto_id: 4, cantidad: 1 },
      ],
    })
    expect(solicitud.id).toBe(7)
  })

  it('lista las solicitudes con GET /solicitudes', async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }, { id: 2 }] })
    const lista = await listarPedidos()
    expect(api.get).toHaveBeenCalledWith('/solicitudes')
    expect(lista).toHaveLength(2)
  })

  it('obtiene una solicitud por su id', async () => {
    api.get.mockResolvedValue({ data: { id: 3, total: 2000 } })
    const solicitud = await obtenerPedido(3)
    expect(api.get).toHaveBeenCalledWith('/solicitudes/3')
    expect(solicitud.total).toBe(2000)
  })

  it('cambia el estado con PATCH /solicitudes/:id/estado', async () => {
    api.patch.mockResolvedValue({ data: { id: 3, estado: 'CONFIRMADA' } })
    const solicitud = await cambiarEstadoPedido(3, 'CONFIRMADA')
    expect(api.patch).toHaveBeenCalledWith('/solicitudes/3/estado', { estado: 'CONFIRMADA' })
    expect(solicitud.estado).toBe('CONFIRMADA')
  })

  it('propaga el error si no hay stock (409)', async () => {
    api.patch.mockRejectedValue(new Error('Request failed with status code 409'))
    await expect(cambiarEstadoPedido(3, 'CONFIRMADA')).rejects.toThrow('409')
  })

  it('define las transiciones válidas de estado', () => {
    expect(TRANSICIONES.PENDIENTE).toEqual(['CONFIRMADA', 'CANCELADA'])
    expect(TRANSICIONES.CONFIRMADA).toEqual(['ENVIADA', 'CANCELADA'])
    expect(TRANSICIONES.ENTREGADA).toEqual([])
    expect(TRANSICIONES.CANCELADA).toEqual([])
    expect(Object.keys(TRANSICIONES)).toEqual(ESTADOS)
  })
})
