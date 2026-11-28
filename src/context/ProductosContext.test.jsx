import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { ProductosProvider, useProductos } from './ProductosContext'
import * as productoService from '../services/productoService'
import * as categoriaService from '../services/categoriaService'

// Los servicios se reemplazan por funciones falsas: se prueba el contexto, no la red.
vi.mock('../services/productoService')
vi.mock('../services/categoriaService')

const PRODUCTOS = [
  { id: 1, nombre: 'Martillo', stock: 25, categoria: 'Herramientas', categoria_id: 1 },
  { id: 2, nombre: 'Taladro', stock: 10, categoria: 'Herramientas', categoria_id: 1 },
]
const CATEGORIAS = [{ id: 1, nombre: 'Herramientas', descripcion: null, productos: 2 }]

const wrapper = ({ children }) => <ProductosProvider>{children}</ProductosProvider>

async function montar() {
  const hook = renderHook(() => useProductos(), { wrapper })
  await waitFor(() => expect(hook.result.current.cargando).toBe(false))
  return hook
}

describe('ProductosContext', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    productoService.listarProductos.mockResolvedValue(PRODUCTOS)
    categoriaService.listarCategorias.mockResolvedValue(CATEGORIAS)
  })

  it('carga productos y categorías desde la API', async () => {
    const { result } = await montar()
    expect(result.current.productos).toEqual(PRODUCTOS)
    expect(result.current.categorias).toEqual(CATEGORIAS)
    expect(result.current.error).toBe('')
  })

  it('guarda un mensaje de error si la API no responde', async () => {
    productoService.listarProductos.mockRejectedValue(new Error('Network Error'))
    const { result } = await montar()
    expect(result.current.error).toBe('No se pudo conectar con el servidor.')
    expect(result.current.productos).toEqual([])
  })

  it('crear llama a la API y vuelve a cargar el catálogo', async () => {
    productoService.crearProducto.mockResolvedValue({ id: 3 })
    const { result } = await montar()
    const dto = { nombre: 'Llave', precio: 5000, stock: 4, categoria_id: 1 }

    await act(async () => {
      await result.current.crear(dto)
    })

    expect(productoService.crearProducto).toHaveBeenCalledWith(dto)
    expect(productoService.listarProductos).toHaveBeenCalledTimes(2)
  })

  it('actualizar llama a la API con el id y los datos', async () => {
    productoService.actualizarProducto.mockResolvedValue({ id: 1 })
    const { result } = await montar()
    const dto = { nombre: 'Martillo XL', precio: 9000, stock: 20, categoria_id: 1 }

    await act(async () => {
      await result.current.actualizar(1, dto)
    })

    expect(productoService.actualizarProducto).toHaveBeenCalledWith(1, dto)
    expect(productoService.listarProductos).toHaveBeenCalledTimes(2)
  })

  it('actualizarStock repone el inventario de un producto', async () => {
    productoService.actualizarStock.mockResolvedValue({ id: 2, stock: 20 })
    const { result } = await montar()

    await act(async () => {
      await result.current.actualizarStock(2, 20)
    })

    expect(productoService.actualizarStock).toHaveBeenCalledWith(2, 20)
  })

  it('eliminar llama a la API y vuelve a cargar el catálogo', async () => {
    productoService.eliminarProducto.mockResolvedValue()
    const { result } = await montar()

    await act(async () => {
      await result.current.eliminar(1)
    })

    expect(productoService.eliminarProducto).toHaveBeenCalledWith(1)
    expect(productoService.listarProductos).toHaveBeenCalledTimes(2)
  })

  it('deja subir el error de la API para que la página lo muestre', async () => {
    productoService.crearProducto.mockRejectedValue(new Error('rechazado'))
    const { result } = await montar()

    await expect(result.current.crear({})).rejects.toThrow('rechazado')
  })

  it('crearCategoria llama a la API y recarga', async () => {
    categoriaService.crearCategoria.mockResolvedValue({ id: 2 })
    const { result } = await montar()

    await act(async () => {
      await result.current.crearCategoria({ nombre: 'Pinturas' })
    })

    expect(categoriaService.crearCategoria).toHaveBeenCalledWith({ nombre: 'Pinturas' })
    expect(categoriaService.listarCategorias).toHaveBeenCalledTimes(2)
  })

  it('lanza error si se usa fuera del provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useProductos())).toThrow()
  })
})
