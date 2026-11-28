import { describe, it, expect } from 'vitest'
import { mensajeApi } from './mensajeApi'

describe('mensajeApi', () => {
  it('avisa que no hay conexión si el servidor no respondió', () => {
    expect(mensajeApi(new Error('Network Error'))).toBe('No se pudo conectar con el servidor.')
  })

  it('usa el mensaje que envía el servidor', () => {
    const error = { response: { status: 409, data: { mensaje: 'Stock insuficiente' } } }
    expect(mensajeApi(error)).toBe('Stock insuficiente')
  })

  it('acepta un cuerpo de error en texto plano', () => {
    const error = { response: { status: 400, data: 'Solicitud inválida' } }
    expect(mensajeApi(error)).toBe('Solicitud inválida')
  })

  it('usa el mensaje por defecto si el servidor no explica el error', () => {
    const error = { response: { status: 500, data: {} } }
    expect(mensajeApi(error, 'No se pudo guardar')).toBe('No se pudo guardar')
  })
})
