import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { obtenerPedido } from '../services/pedidoService'
import Resultado from './Resultado'

vi.mock('../services/pedidoService')

const SOLICITUD = {
  id: 1,
  estado: 'PENDIENTE',
  total: 2000,
  direccion: 'Calle 1',
  creado_en: '2026-11-27T15:00:00.000Z',
  cliente: { id: 10, nombre: 'Gabo', correo: 'g@correo.cl' },
  items: [{ producto_id: 1, nombre: 'Martillo', cantidad: 2, precio_unitario: 1000, subtotal: 2000 }],
}

function montar(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/resultado/:id" element={<Resultado />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('Resultado (página)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('muestra el número y el detalle de una solicitud registrada', async () => {
    obtenerPedido.mockResolvedValue(SOLICITUD)
    montar('/resultado/1')
    expect(
      await screen.findByRole('heading', { name: /Solicitud N° 1 registrada/ })
    ).toBeInTheDocument()
    expect(screen.getByText('Martillo')).toBeInTheDocument()
    expect(obtenerPedido).toHaveBeenCalledWith('1')
  })

  it('muestra un aviso de error en /resultado/error sin llamar a la API', () => {
    montar('/resultado/error')
    expect(
      screen.getByRole('heading', { name: 'No se pudo registrar la solicitud' })
    ).toBeInTheDocument()
    expect(obtenerPedido).not.toHaveBeenCalled()
  })

  it('muestra el mensaje de la API si la solicitud no existe', async () => {
    obtenerPedido.mockRejectedValue({
      response: { status: 404, data: { mensaje: 'Solicitud no encontrada' } },
    })
    montar('/resultado/99')
    expect(await screen.findByText('Solicitud no encontrada')).toBeInTheDocument()
  })

  it('avisa si no hay conexión con el servidor', async () => {
    obtenerPedido.mockRejectedValue(new Error('Network Error'))
    montar('/resultado/1')
    expect(await screen.findByText('No se pudo conectar con el servidor.')).toBeInTheDocument()
  })
})
