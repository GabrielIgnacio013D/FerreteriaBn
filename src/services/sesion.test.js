import { describe, it, expect, beforeEach } from 'vitest'
import {
  guardarToken,
  guardarUsuario,
  leerToken,
  leerUsuario,
  leerSesion,
  borrarSesion,
} from './sesion'

describe('sesion (sessionStorage)', () => {
  beforeEach(() => sessionStorage.clear())

  it('no hay sesión al inicio', () => {
    expect(leerSesion()).toBeNull()
    expect(leerToken()).toBeNull()
    expect(leerUsuario()).toBeNull()
  })

  it('guarda y lee el token y el usuario', () => {
    guardarToken('abc.def.ghi')
    guardarUsuario({ id: 1, nombre: 'Ana', rol: 'ADMIN' })
    expect(leerSesion()).toEqual({ token: 'abc.def.ghi', usuario: { id: 1, nombre: 'Ana', rol: 'ADMIN' } })
  })

  it('no usa localStorage', () => {
    guardarToken('abc')
    expect(localStorage.length).toBe(0)
  })

  it('devuelve null si el usuario guardado está dañado', () => {
    sessionStorage.setItem('ferreteria.usuario', '{no es json')
    expect(leerUsuario()).toBeNull()
  })

  it('borrarSesion elimina todo', () => {
    guardarToken('abc')
    guardarUsuario({ id: 1 })
    borrarSesion()
    expect(leerSesion()).toBeNull()
    expect(leerUsuario()).toBeNull()
  })
})
