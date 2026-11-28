import { useState } from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';
import InputTexto from '../atoms/InputTexto';
import BotonSubmit from '../atoms/BotonSubmit';
import { validarObligatorio, validarNumero } from '../../utils/validaciones';

const VACIO = {
  nombre: '',
  descripcion: '',
  categoriaId: '',
  precio: '',
  stock: '',
  stockCritico: '5',
  oferta: false,
};

const esEntero = (valor) => Number.isInteger(Number(valor));

function FormularioProducto({ producto, categorias, onGuardar, onCancelar }) {
  const [datos, setDatos] = useState(
    producto
      ? {
          nombre: producto.nombre,
          descripcion: producto.descripcion ?? '',
          categoriaId: String(producto.categoria_id),
          precio: String(producto.precio),
          stock: String(producto.stock),
          stockCritico: String(producto.stock_critico ?? 5),
          oferta: Boolean(producto.oferta),
        }
      : VACIO
  );
  const [errores, setErrores] = useState({});

  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value });

  const manejarSubmit = (e) => {
    e.preventDefault();

    const nuevos = {
      nombre: validarObligatorio(datos.nombre, 'El nombre'),
      categoriaId: validarObligatorio(datos.categoriaId, 'La categoría'),
      precio:
        validarNumero(datos.precio, 1, 'El precio') ||
        (esEntero(datos.precio) ? '' : 'El precio debe ser un número entero'),
      stock:
        validarNumero(datos.stock, 0, 'El stock') ||
        (esEntero(datos.stock) ? '' : 'El stock debe ser un número entero'),
      stockCritico:
        validarNumero(datos.stockCritico, 0, 'El stock crítico') ||
        (esEntero(datos.stockCritico) ? '' : 'El stock crítico debe ser un número entero'),
    };
    setErrores(nuevos);

    if (Object.values(nuevos).every((mensaje) => mensaje === '')) {
      // Con los nombres de campo que espera la API (snake_case)
      onGuardar({
        nombre: datos.nombre.trim(),
        descripcion: datos.descripcion.trim(),
        categoria_id: Number(datos.categoriaId),
        precio: Number(datos.precio),
        stock: Number(datos.stock),
        stock_critico: Number(datos.stockCritico),
        oferta: datos.oferta,
      });
    }
  };

  return (
    <Form noValidate onSubmit={manejarSubmit}>
      <InputTexto
        id="producto-nombre"
        label="Nombre"
        value={datos.nombre}
        onChange={cambiar('nombre')}
        error={errores.nombre}
      />
      <InputTexto
        id="producto-descripcion"
        label="Descripción"
        value={datos.descripcion}
        onChange={cambiar('descripcion')}
      />

      <Form.Group className="mb-3" controlId="producto-categoria">
        <Form.Label>Categoría</Form.Label>
        <Form.Select
          value={datos.categoriaId}
          onChange={cambiar('categoriaId')}
          isInvalid={Boolean(errores.categoriaId)}
        >
          <option value="">Selecciona una categoría</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </Form.Select>
        <Form.Control.Feedback type="invalid">{errores.categoriaId}</Form.Control.Feedback>
      </Form.Group>

      <Row>
        <Col md={4}>
          <InputTexto
            id="producto-precio"
            label="Precio"
            type="number"
            value={datos.precio}
            onChange={cambiar('precio')}
            error={errores.precio}
          />
        </Col>
        <Col md={4}>
          <InputTexto
            id="producto-stock"
            label="Stock"
            type="number"
            value={datos.stock}
            onChange={cambiar('stock')}
            error={errores.stock}
          />
        </Col>
        <Col md={4}>
          <InputTexto
            id="producto-stock-critico"
            label="Stock crítico"
            type="number"
            value={datos.stockCritico}
            onChange={cambiar('stockCritico')}
            error={errores.stockCritico}
          />
        </Col>
      </Row>

      <Form.Check
        type="checkbox"
        id="producto-oferta"
        label="En oferta"
        className="mb-3"
        checked={datos.oferta}
        onChange={(e) => setDatos({ ...datos, oferta: e.target.checked })}
      />

      <BotonSubmit texto="Guardar" variante="success" />
      <Button variant="outline-secondary" className="w-100 mt-2" onClick={onCancelar}>
        Cancelar
      </Button>
    </Form>
  );
}

export default FormularioProducto;
