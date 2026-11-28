import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Login from './Login'

const navegar = vi.hoisted(() => vi.fn())
const iniciarSesion = vi.hoisted(() => vi.fn())

vi.mock('react-router-dom', async (importOriginal) => {
  const real = await importOriginal()
  return { ...real, useNavigate: () => navegar }
})

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ iniciarSesion, usuario: null }),
}))

async function llenarYEnviar() {
  await userEvent.type(screen.getByLabelText('Correo Electrónico'), 'gabo@correo.cl')
  await userEvent.type(screen.getByLabelText('Contraseña'), '123456')
  await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))
}

describe('Login (página)', () => {
  beforeEach(() => {
    navegar.mockReset()
    iniciarSesion.mockReset()
  })

  it('inicia sesión con la API y navega a /menu con datos válidos', async () => {
    iniciarSesion.mockResolvedValue({ id: 1, rol: 'CLIENTE' })
    render(<MemoryRouter><Login /></MemoryRouter>)
    await llenarYEnviar()

    await waitFor(() => expect(navegar).toHaveBeenCalledWith('/menu'))
    expect(iniciarSesion).toHaveBeenCalledWith({ correo: 'gabo@correo.cl', password: '123456' })
  })

  it('muestra el mensaje de la API y no navega si las credenciales son inválidas', async () => {
    iniciarSesion.mockRejectedValue({
      response: { status: 401, data: { error: 'Credenciales inválidas' } },
    })
    render(<MemoryRouter><Login /></MemoryRouter>)
    await llenarYEnviar()

    expect(await screen.findByText('Credenciales inválidas')).toBeInTheDocument()
    expect(navegar).not.toHaveBeenCalled()
  })

  it('no llama a la API si el formulario tiene errores', async () => {
    render(<MemoryRouter><Login /></MemoryRouter>)
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    expect(screen.getByText('El correo es obligatorio')).toBeInTheDocument()
    expect(iniciarSesion).not.toHaveBeenCalled()
    expect(navegar).not.toHaveBeenCalled()
  })
})
