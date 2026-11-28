import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioProducto from './FormularioProducto'

const CATEGORIAS = [
  { id: 1, nombre: 'Herramientas' },
  { id: 2, nombre: 'Pinturas' },
]

function montar(props = {}) {
  const onGuardar = vi.fn()
  const onCancelar = vi.fn()
  render(
    <FormularioProducto
      categorias={CATEGORIAS}
      onGuardar={onGuardar}
      onCancelar={onCancelar}
      {...props}
    />
  )
  return { onGuardar, onCancelar }
}

describe('FormularioProducto', () => {
  it('muestra errores y no guarda si los campos están vacíos', async () => {
    const { onGuardar } = montar()
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument()
    expect(screen.getByText('El precio es obligatorio')).toBeInTheDocument()
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it('ofrece las categorías de la API en un selector', () => {
    montar()
    const opciones = screen.getAllByRole('option').map((o) => o.textContent)
    expect(opciones).toEqual(['Selecciona una categoría', 'Herramientas', 'Pinturas'])
  })

  it('envía los datos con los nombres de campo que espera la API', async () => {
    const { onGuardar } = montar()
    await userEvent.type(screen.getByLabelText('Nombre'), 'Martillo')
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), '1')
    await userEvent.type(screen.getByLabelText('Precio'), '15990')
    await userEvent.type(screen.getByLabelText('Stock'), '5')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(onGuardar).toHaveBeenCalledWith({
      nombre: 'Martillo',
      descripcion: '',
      categoria_id: 1,
      precio: 15990,
      stock: 5,
      stock_critico: 5,
      oferta: false,
    })
  })

  it('envía oferta en true al marcar la casilla En oferta', async () => {
    const { onGuardar } = montar()
    await userEvent.type(screen.getByLabelText('Nombre'), 'Martillo')
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), '1')
    await userEvent.type(screen.getByLabelText('Precio'), '15990')
    await userEvent.type(screen.getByLabelText('Stock'), '5')
    await userEvent.click(screen.getByLabelText('En oferta'))
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(onGuardar).toHaveBeenCalledWith(expect.objectContaining({ oferta: true }))
  })

  it('no guarda si el precio no es un número entero', async () => {
    const { onGuardar } = montar()
    await userEvent.type(screen.getByLabelText('Nombre'), 'Martillo')
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), '1')
    await userEvent.type(screen.getByLabelText('Precio'), '10.5')
    await userEvent.type(screen.getByLabelText('Stock'), '5')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it('carga los datos del producto al editar', () => {
    const producto = {
      id: 1,
      nombre: 'Martillo',
      descripcion: 'De acero',
      categoria_id: 2,
      categoria: 'Pinturas',
      precio: 15990,
      stock: 12,
      stock_critico: 3,
      oferta: true,
    }
    montar({ producto })
    expect(screen.getByLabelText('Nombre')).toHaveValue('Martillo')
    expect(screen.getByLabelText('Categoría')).toHaveValue('2')
    expect(screen.getByLabelText('Stock')).toHaveValue(12)
    expect(screen.getByLabelText('Stock crítico')).toHaveValue(3)
    expect(screen.getByLabelText('En oferta')).toBeChecked()
  })

  it('llama a onCancelar al presionar Cancelar', async () => {
    const { onCancelar } = montar()
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancelar).toHaveBeenCalled()
  })
})
