import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  actualizarStock,
  eliminarProducto,
} from './productoService'
import { api } from './api'

// Se reemplaza Axios por funciones falsas: así se prueba qué se pide a la API, sin servidor.
vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))

describe('productoService', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('lista los productos con GET /productos', async () => {
    api.get.mockResolvedValue({ data: [{ id: 1, nombre: 'Martillo' }] })
    const lista = await listarProductos()
    expect(api.get).toHaveBeenCalledWith('/productos')
    expect(lista).toEqual([{ id: 1, nombre: 'Martillo' }])
  })

  it('obtiene un producto con GET /productos/:id', async () => {
    api.get.mockResolvedValue({ data: { id: 3, nombre: 'Sierra' } })
    const producto = await obtenerProducto(3)
    expect(api.get).toHaveBeenCalledWith('/productos/3')
    expect(producto.nombre).toBe('Sierra')
  })

  it('crea un producto con POST /productos', async () => {
    const dto = { nombre: 'Taladro', precio: 50000, stock: 3, categoria_id: 2 }
    api.post.mockResolvedValue({ data: { id: 9, ...dto } })
    const creado = await crearProducto(dto)
    expect(api.post).toHaveBeenCalledWith('/productos', dto)
    expect(creado.id).toBe(9)
  })

  it('actualiza un producto con PUT /productos/:id', async () => {
    const dto = { nombre: 'Taladro', precio: 45000, stock: 3, categoria_id: 2 }
    api.put.mockResolvedValue({ data: { id: 9, ...dto } })
    const actualizado = await actualizarProducto(9, dto)
    expect(api.put).toHaveBeenCalledWith('/productos/9', dto)
    expect(actualizado.precio).toBe(45000)
  })

  it('repone el stock con PATCH /productos/:id/stock', async () => {
    api.patch.mockResolvedValue({ data: { id: 9, stock: 20 } })
    const producto = await actualizarStock(9, 20)
    expect(api.patch).toHaveBeenCalledWith('/productos/9/stock', { stock: 20 })
    expect(producto.stock).toBe(20)
  })

  it('elimina un producto con DELETE /productos/:id', async () => {
    api.delete.mockResolvedValue({ status: 204 })
    await eliminarProducto(9)
    expect(api.delete).toHaveBeenCalledWith('/productos/9')
  })

  it('propaga el error si la API rechaza la solicitud', async () => {
    api.post.mockRejectedValue(new Error('Request failed with status code 403'))
    await expect(crearProducto({})).rejects.toThrow('403')
  })
})
