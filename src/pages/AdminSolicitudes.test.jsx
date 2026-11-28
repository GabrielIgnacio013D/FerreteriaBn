import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { listarPedidos, cambiarEstadoPedido } from '../services/pedidoService'
import AdminSolicitudes from './AdminSolicitudes'

const recargar = vi.hoisted(() => vi.fn())

// Se dejan reales las constantes (TRANSICIONES) y se reemplazan solo las llamadas a la API
vi.mock('../services/pedidoService', async (importOriginal) => ({
  ...(await importOriginal()),
  listarPedidos: vi.fn(),
  cambiarEstadoPedido: vi.fn(),
}))
vi.mock('../context/ProductosContext', () => ({
  useProductos: () => ({ recargar }),
}))

const SOLICITUD = {
  id: 1,
  estado: 'PENDIENTE',
  total: 2000,
  direccion: 'Calle 1',
  creado_en: '2026-11-27T15:00:00.000Z',
  cliente: { id: 10, nombre: 'Gabo Fuentes', correo: 'g@correo.cl' },
}

function montar() {
  render(
    <MemoryRouter>
      <AdminSolicitudes />
    </MemoryRouter>
  )
}

describe('AdminSolicitudes (página)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('avisa cuando no hay solicitudes', async () => {
    listarPedidos.mockResolvedValue([])
    montar()
    expect(await screen.findByText('Aún no hay solicitudes.')).toBeInTheDocument()
  })

  it('muestra el cliente de cada solicitud', async () => {
    listarPedidos.mockResolvedValue([SOLICITUD])
    montar()
    expect(await screen.findByText('Gabo Fuentes')).toBeInTheDocument()
  })

  it('solo ofrece el estado actual y las transiciones válidas', async () => {
    listarPedidos.mockResolvedValue([SOLICITUD])
    montar()
    await screen.findByText('Gabo Fuentes')

    const opciones = screen.getAllByRole('option').map((o) => o.textContent)
    expect(opciones).toEqual(['PENDIENTE', 'CONFIRMADA', 'CANCELADA'])
  })

  it('cambia el estado en la API y refresca el catálogo', async () => {
    listarPedidos.mockResolvedValue([SOLICITUD])
    cambiarEstadoPedido.mockResolvedValue({ ...SOLICITUD, estado: 'CONFIRMADA' })
    montar()

    await userEvent.selectOptions(await screen.findByRole('combobox'), 'CONFIRMADA')

    expect(cambiarEstadoPedido).toHaveBeenCalledWith(1, 'CONFIRMADA')
    // Confirmar descuenta stock en el servidor, por eso se vuelve a cargar el catálogo
    expect(recargar).toHaveBeenCalled()
  })

  it('muestra el error si no alcanza el stock al confirmar (409)', async () => {
    listarPedidos.mockResolvedValue([SOLICITUD])
    cambiarEstadoPedido.mockRejectedValue({
      response: {
        status: 409,
        data: { mensaje: 'Stock insuficiente para "Martillo": no se puede confirmar' },
      },
    })
    montar()

    await userEvent.selectOptions(await screen.findByRole('combobox'), 'CONFIRMADA')

    expect(
      await screen.findByText('Stock insuficiente para "Martillo": no se puede confirmar')
    ).toBeInTheDocument()
  })

  it('bloquea el selector si el estado es final', async () => {
    listarPedidos.mockResolvedValue([{ ...SOLICITUD, estado: 'ENTREGADA' }])
    montar()
    expect(await screen.findByRole('combobox')).toBeDisabled()
  })
})
