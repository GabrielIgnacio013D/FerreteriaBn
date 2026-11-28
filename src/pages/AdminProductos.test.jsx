import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ProductosProvider } from '../context/ProductosContext'
import * as productoService from '../services/productoService'
import * as categoriaService from '../services/categoriaService'
import AdminProductos from './AdminProductos'

vi.mock('../services/productoService')
vi.mock('../services/categoriaService')

const PRODUCTOS = [
  { id: 1, nombre: 'Martillo', precio: 8990, stock: 25, stock_critico: 5, categoria_id: 1, categoria: 'Herramientas' },
  { id: 2, nombre: 'Taladro', precio: 49990, stock: 10, stock_critico: 3, categoria_id: 1, categoria: 'Herramientas' },
]
const CATEGORIAS = [{ id: 1, nombre: 'Herramientas', descripcion: null, productos: 2 }]

function montar() {
  render(
    <MemoryRouter>
      <ProductosProvider>
        <AdminProductos />
      </ProductosProvider>
    </MemoryRouter>
  )
}

describe('AdminProductos (página)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    productoService.listarProductos.mockResolvedValue(PRODUCTOS)
    categoriaService.listarCategorias.mockResolvedValue(CATEGORIAS)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('muestra la tabla con botones Editar y Eliminar', async () => {
    montar()
    expect(screen.getByRole('heading', { name: 'Administrar productos' })).toBeInTheDocument()
    expect((await screen.findAllByRole('button', { name: 'Editar' })).length).toBe(2)
    expect(screen.getAllByRole('button', { name: 'Eliminar' }).length).toBe(2)
    expect(screen.getByText('Martillo')).toBeInTheDocument()
  })

  it('crea un producto nuevo enviándolo a la API', async () => {
    productoService.crearProducto.mockResolvedValue({ id: 3 })
    montar()
    await screen.findAllByRole('button', { name: 'Editar' })

    await userEvent.click(screen.getByRole('button', { name: '+ Nuevo producto' }))
    await userEvent.type(screen.getByLabelText('Nombre'), 'Producto de prueba XYZ')
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), '1')
    await userEvent.type(screen.getByLabelText('Precio'), '1000')
    await userEvent.type(screen.getByLabelText('Stock'), '5')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('Producto creado correctamente.')).toBeInTheDocument()
    expect(productoService.crearProducto).toHaveBeenCalledWith({
      nombre: 'Producto de prueba XYZ',
      descripcion: '',
      categoria_id: 1,
      precio: 1000,
      stock: 5,
      stock_critico: 5,
      oferta: false,
    })
  })

  it('muestra el mensaje de error que devuelve la API al guardar', async () => {
    productoService.crearProducto.mockRejectedValue({
      response: { status: 400, data: { mensaje: 'La categoría indicada no existe' } },
    })
    montar()
    await screen.findAllByRole('button', { name: 'Editar' })

    await userEvent.click(screen.getByRole('button', { name: '+ Nuevo producto' }))
    await userEvent.type(screen.getByLabelText('Nombre'), 'Otro producto')
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), '1')
    await userEvent.type(screen.getByLabelText('Precio'), '1000')
    await userEvent.type(screen.getByLabelText('Stock'), '5')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('La categoría indicada no existe')).toBeInTheDocument()
    expect(screen.queryByText('Producto creado correctamente.')).not.toBeInTheDocument()
  })

  it('abre el formulario de edición y lo cierra con Cancelar', async () => {
    montar()
    await userEvent.click((await screen.findAllByRole('button', { name: 'Editar' }))[0])
    expect(screen.getByRole('heading', { name: 'Editar producto' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('heading', { name: 'Editar producto' })).not.toBeInTheDocument()
  })

  it('elimina un producto en la API cuando se confirma', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    productoService.eliminarProducto.mockResolvedValue()
    montar()

    await userEvent.click((await screen.findAllByRole('button', { name: 'Eliminar' }))[0])

    expect(await screen.findByText('Producto eliminado correctamente.')).toBeInTheDocument()
    expect(productoService.eliminarProducto).toHaveBeenCalledWith(1)
  })

  it('no elimina nada si se cancela la confirmación', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    montar()

    await userEvent.click((await screen.findAllByRole('button', { name: 'Eliminar' }))[0])

    expect(productoService.eliminarProducto).not.toHaveBeenCalled()
  })
})
