import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ProductosProvider } from '../context/ProductosContext'
import * as productoService from '../services/productoService'
import * as categoriaService from '../services/categoriaService'
import Categorias from './Categorias'

vi.mock('../services/productoService')
vi.mock('../services/categoriaService')

const navegar = vi.hoisted(() => vi.fn())

vi.mock('react-router-dom', async (importOriginal) => {
  const real = await importOriginal()
  return { ...real, useNavigate: () => navegar }
})

function montar() {
  render(
    <MemoryRouter>
      <ProductosProvider>
        <Categorias />
      </ProductosProvider>
    </MemoryRouter>
  )
}

describe('Categorias (página)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    navegar.mockClear()
    productoService.listarProductos.mockResolvedValue([])
    categoriaService.listarCategorias.mockResolvedValue([
      { id: 1, nombre: 'Herramientas', descripcion: 'Manuales y eléctricas', productos: 4 },
      { id: 2, nombre: 'Pinturas', descripcion: null, productos: 2 },
    ])
  })

  it('muestra el título y las categorías de la API', async () => {
    montar()
    expect(screen.getByRole('heading', { name: 'Categorías' })).toBeInTheDocument()
    expect((await screen.findAllByRole('button', { name: 'Ver productos' })).length).toBe(2)
    expect(screen.getByText('Herramientas')).toBeInTheDocument()
    expect(screen.getByText('4 producto(s)')).toBeInTheDocument()
  })

  it('navega a /productos enviando la categoría elegida', async () => {
    montar()
    await userEvent.click((await screen.findAllByRole('button', { name: 'Ver productos' }))[0])

    expect(navegar).toHaveBeenCalledWith(
      '/productos',
      expect.objectContaining({ state: { categoria: 'Herramientas' } })
    )
  })

  it('muestra un aviso si la API no responde', async () => {
    categoriaService.listarCategorias.mockRejectedValue(new Error('Network Error'))
    montar()
    expect(await screen.findByText('No se pudo conectar con el servidor.')).toBeInTheDocument()
  })
})
