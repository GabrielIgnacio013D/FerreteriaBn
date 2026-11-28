import { describe, it, expect } from 'vitest'
import {
  loginRequestDto,
  registroRequestDto,
  crearUsuarioRequestDto,
  actualizarUsuarioRequestDto,
  usuarioResponseDto,
} from './usuario.dto'

describe('DTO de usuario', () => {
  it('loginRequestDto usa los nombres del contrato y recorta el correo', () => {
    expect(loginRequestDto({ email: ' a@b.cl ', password: 'x' })).toEqual({ correo: 'a@b.cl', password: 'x' })
  })

  it('registroRequestDto arma nombre, correo y password', () => {
    expect(registroRequestDto({ nombre: ' Ana ', email: 'a@b.cl', clave: '12345678' })).toEqual({
      nombre: 'Ana',
      correo: 'a@b.cl',
      password: '12345678',
    })
  })

  it('crearUsuarioRequestDto envía el rol en mayúsculas', () => {
    expect(
      crearUsuarioRequestDto({ nombre: 'Ana', email: 'a@b.cl', clave: '12345678', rol: 'admin' })
    ).toEqual({ nombre: 'Ana', correo: 'a@b.cl', password: '12345678', rol: 'ADMIN' })
  })

  it('actualizarUsuarioRequestDto solo envía la contraseña si se escribió una', () => {
    const base = { nombre: 'Ana', email: 'a@b.cl', rol: 'cliente' }
    expect(actualizarUsuarioRequestDto({ ...base, clave: '' }, true)).toEqual({
      nombre: 'Ana',
      correo: 'a@b.cl',
      rol: 'CLIENTE',
      activo: true,
    })
    expect(actualizarUsuarioRequestDto({ ...base, clave: 'nueva12345' }, false)).toEqual({
      nombre: 'Ana',
      correo: 'a@b.cl',
      rol: 'CLIENTE',
      activo: false,
      password: 'nueva12345',
    })
  })

  it('usuarioResponseDto adapta la respuesta de la API a la interfaz', () => {
    expect(
      usuarioResponseDto({ id: 2, nombre: 'Pedro', correo: 'p@b.cl', rol: 'ADMIN', activo: true, creado_en: 'x' })
    ).toEqual({ id: 2, nombre: 'Pedro', email: 'p@b.cl', rol: 'admin', activo: true })
  })
})
