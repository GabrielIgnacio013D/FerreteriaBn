import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  listarCategorias,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
} from './categoriaService'
import { api } from './api'

vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}))

describe('categoriaService', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('lista las categorías con GET /categorias', async () => {
    api.get.mockResolvedValue({ data: [{ id: 1, nombre: 'Herramientas', productos: 4 }] })
    const lista = await listarCategorias()
    expect(api.get).toHaveBeenCalledWith('/categorias')
    expect(lista[0].productos).toBe(4)
  })

  it('crea una categoría con POST /categorias', async () => {
    const dto = { nombre: 'Pinturas', descripcion: 'Látex y esmaltes' }
    api.post.mockResolvedValue({ data: { id: 5, ...dto } })
    const creada = await crearCategoria(dto)
    expect(api.post).toHaveBeenCalledWith('/categorias', dto)
    expect(creada.id).toBe(5)
  })

  it('actualiza una categoría con PUT /categorias/:id', async () => {
    const dto = { nombre: 'Pinturas y barnices', descripcion: '' }
    api.put.mockResolvedValue({ data: { id: 5, ...dto } })
    await actualizarCategoria(5, dto)
    expect(api.put).toHaveBeenCalledWith('/categorias/5', dto)
  })

  it('elimina una categoría con DELETE /categorias/:id', async () => {
    api.delete.mockResolvedValue({ status: 204 })
    await eliminarCategoria(5)
    expect(api.delete).toHaveBeenCalledWith('/categorias/5')
  })
})
