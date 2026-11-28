import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ProductosProvider } from '../context/ProductosContext'
import * as productoService from '../services/productoService'
import * as categoriaService from '../services/categoriaService'
import AdminCriticos from './AdminCriticos'

vi.mock('../services/productoService')
vi.mock('../services/categoriaService')

const CRITICO = {
  id: 1,
  nombre: 'Producto crítico XYZ',
  precio: 1000,
  stock: 0,
  stock_critico: 5,
  categoria_id: 1,
  categoria: 'Pruebas',
}
const NORMAL = {
  id: 2,
  nombre: 'Producto con stock',
  precio: 2000,
  stock: 50,
  stock_critico: 5,
  categoria_id: 1,
  categoria: 'Pruebas',
}

function montar() {
  render(
    <MemoryRouter>
      <ProductosProvider>
        <AdminCriticos />
      </ProductosProvider>
    </MemoryRouter>
  )
}

describe('AdminCriticos (página)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    categoriaService.listarCategorias.mockResolvedValue([])
  })

  it('lista solo los productos con poco stock', async () => {
    productoService.listarProductos.mockResolvedValue([CRITICO, NORMAL])
    montar()
    expect(await screen.findByText('Producto crítico XYZ')).toBeInTheDocument()
    expect(screen.queryByText('Producto con stock')).not.toBeInTheDocument()
  })

  it('al reponer, repone el stock en la API y el producto sale de la lista', async () => {
    // Primera carga: crítico. Después de reponer, la API ya devuelve el stock nuevo.
    productoService.listarProductos
      .mockResolvedValueOnce([CRITICO])
      .mockResolvedValue([{ ...CRITICO, stock: 10 }])
    productoService.actualizarStock.mockResolvedValue({ id: 1, stock: 10 })
    montar()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Reponer Producto crítico XYZ' })
    )

    expect(productoService.actualizarStock).toHaveBeenCalledWith(1, 10)
    await waitFor(() =>
      expect(screen.queryByText('Producto crítico XYZ')).not.toBeInTheDocument()
    )
  })

  it('muestra el error si la API rechaza la reposición', async () => {
    productoService.listarProductos.mockResolvedValue([CRITICO])
    productoService.actualizarStock.mockRejectedValue({
      response: { status: 403, data: { mensaje: 'Solo un administrador puede hacer esto' } },
    })
    montar()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Reponer Producto crítico XYZ' })
    )

    expect(await screen.findByText('Solo un administrador puede hacer esto')).toBeInTheDocument()
  })
})
