import { describe, it, expect } from 'vitest'
import { obtenerMensajeError } from './errores'

describe('obtenerMensajeError', () => {
  it('usa el mensaje que envía la API', () => {
    const error = { response: { status: 409, data: { error: 'El correo ya está registrado' } } }
    expect(obtenerMensajeError(error)).toBe('El correo ya está registrado')
  })

  it('explica el 403 sin cuerpo', () => {
    expect(obtenerMensajeError({ response: { status: 403, data: {} } })).toMatch(/permiso/)
  })

  it('explica el 401 sin cuerpo', () => {
    expect(obtenerMensajeError({ response: { status: 401, data: {} } })).toMatch(/sesión/)
  })

  it('informa otros estados con su código', () => {
    expect(obtenerMensajeError({ response: { status: 500, data: null } })).toContain('500')
  })

  it('distingue el tiempo agotado', () => {
    expect(obtenerMensajeError({ code: 'ECONNABORTED' })).toMatch(/tardó demasiado/)
  })

  it('avisa cuando no hay respuesta', () => {
    expect(obtenerMensajeError({})).toMatch(/No fue posible contactar la API/)
  })
})
