import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { ProductosProvider } from '../context/ProductosContext'
import { CarritoProvider } from '../context/CarritoContext'
import * as productoService from '../services/productoService'
import * as categoriaService from '../services/categoriaService'
import ProductoDetalle from './ProductoDetalle'

vi.mock('../services/productoService')
vi.mock('../services/categoriaService')

const PRIMERO = {
  id: 1,
  nombre: 'Martillo carpintero',
  descripcion: 'Martillo de acero',
  precio: 8990,
  stock: 25,
  stock_critico: 5,
  categoria_id: 1,
  categoria: 'Herramientas',
}

function montar(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <ProductosProvider>
        <CarritoProvider>
          <Routes>
            <Route path="/productos/:id" element={<ProductoDetalle />} />
          </Routes>
        </CarritoProvider>
      </ProductosProvider>
    </MemoryRouter>
  )
}

describe('ProductoDetalle (página)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear() // el carrito sigue guardándose en el navegador
    productoService.listarProductos.mockResolvedValue([PRIMERO])
    categoriaService.listarCategorias.mockResolvedValue([])
  })

  it('muestra el nombre del producto de la ruta', async () => {
    montar(`/productos/${PRIMERO.id}`)
    expect(await screen.findByRole('heading', { name: PRIMERO.nombre })).toBeInTheDocument()
  })

  it('cambia el título de la pestaña con el hook useTituloPagina', async () => {
    montar(`/productos/${PRIMERO.id}`)
    await waitFor(() => expect(document.title).toBe(`${PRIMERO.nombre} | Ferretería BN`))
  })

  it('muestra un aviso de carga mientras llega el catálogo', () => {
    productoService.listarProductos.mockReturnValue(new Promise(() => {}))
    montar(`/productos/${PRIMERO.id}`)
    expect(screen.getByText('Cargando producto...')).toBeInTheDocument()
  })

  it('avisa cuando el producto no existe', async () => {
    montar('/productos/99999')
    expect(await screen.findByText('Producto no encontrado.')).toBeInTheDocument()
  })

  it('agrega el producto al carrito y lo guarda', async () => {
    montar(`/productos/${PRIMERO.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Agregar al carrito' }))

    expect(screen.getByText(/Producto agregado al carrito/)).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('carrito'))[0].id).toBe(PRIMERO.id)
  })
})
