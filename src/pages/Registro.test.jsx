import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { CarritoProvider } from '../context/CarritoContext'
import Registro from './Registro'

const navegar = vi.hoisted(() => vi.fn())
const registrar = vi.hoisted(() => vi.fn())
const iniciarSesion = vi.hoisted(() => vi.fn())

vi.mock('react-router-dom', async (importOriginal) => {
  const real = await importOriginal()
  return { ...real, useNavigate: () => navegar }
})

vi.mock('../services/authService', () => ({ registrar }))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ iniciarSesion, usuario: null }),
}))

function montar() {
  render(
    <MemoryRouter>
      <CarritoProvider>
        <Registro />
      </CarritoProvider>
    </MemoryRouter>
  )
}

async function llenar(email = 'gabo@correo.cl', clave = '123456', confirmar = '123456') {
  await userEvent.type(screen.getByLabelText('Nombre'), 'Gabo')
  await userEvent.type(screen.getByLabelText('Correo'), email)
  await userEvent.type(screen.getByLabelText('Contraseña'), clave)
  await userEvent.type(screen.getByLabelText('Confirmar contraseña'), confirmar)
  await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
}

describe('Registro (página)', () => {
  beforeEach(() => {
    localStorage.clear()
    navegar.mockReset()
    registrar.mockReset()
    iniciarSesion.mockReset()
  })

  it('muestra errores si los campos están vacíos', async () => {
    montar()
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument()
    expect(registrar).not.toHaveBeenCalled()
    expect(navegar).not.toHaveBeenCalled()
  })

  it('avisa si las contraseñas no coinciden', async () => {
    montar()
    await llenar('gabo@correo.cl', '123456', '654321')
    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument()
    expect(registrar).not.toHaveBeenCalled()
  })

  it('muestra el error de la API si el correo ya está registrado', async () => {
    registrar.mockRejectedValue({
      response: { status: 409, data: { error: 'El correo ya está registrado' } },
    })
    montar()
    await llenar()
    expect(await screen.findByText('El correo ya está registrado')).toBeInTheDocument()
    expect(navegar).not.toHaveBeenCalled()
  })

  it('registra, inicia sesión y navega al menú con datos válidos', async () => {
    registrar.mockResolvedValue({ id: 1 })
    iniciarSesion.mockResolvedValue({ id: 1 })
    montar()
    await llenar()

    await waitFor(() => expect(navegar).toHaveBeenCalledWith('/menu'))
    expect(registrar).toHaveBeenCalledWith({
      nombre: 'Gabo',
      correo: 'gabo@correo.cl',
      password: '123456',
    })
    expect(iniciarSesion).toHaveBeenCalledWith({ correo: 'gabo@correo.cl', password: '123456' })
  })
})
