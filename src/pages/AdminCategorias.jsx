import { useState } from 'react';
import { Table, Button, Form } from 'react-bootstrap';
import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import InputTexto from '../components/atoms/InputTexto';
import BotonSubmit from '../components/atoms/BotonSubmit';
import { useProductos } from '../context/ProductosContext';
import { validarObligatorio } from '../utils/validaciones';
import { mensajeApi } from '../utils/mensajeApi';
import { useTituloPagina } from '../hooks/useTituloPagina';

function AdminCategorias() {
  const { categorias, cargando, crearCategoria, actualizarCategoria, eliminarCategoria } =
    useProductos();
  useTituloPagina('Categorías (admin)');

  // null = formulario cerrado, 'nueva' = creando, objeto categoría = editando
  const [editando, setEditando] = useState(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [errorNombre, setErrorNombre] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const abrir = (categoria) => {
    setEditando(categoria);
    setNombre(categoria === 'nueva' ? '' : categoria.nombre);
    setDescripcion(categoria === 'nueva' ? '' : categoria.descripcion ?? '');
    setErrorNombre('');
    setError('');
    setMensaje('');
  };

  const guardar = async (e) => {
    e.preventDefault();
    const mensajeError = validarObligatorio(nombre, 'El nombre');
    setErrorNombre(mensajeError);
    if (mensajeError) return;

    setError('');
    const dto = { nombre: nombre.trim(), descripcion: descripcion.trim() };
    try {
      if (editando === 'nueva') {
        await crearCategoria(dto);
        setMensaje(`Categoría "${dto.nombre}" creada.`);
      } else {
        await actualizarCategoria(editando.id, dto);
        setMensaje(`Categoría "${dto.nombre}" actualizada.`);
      }
      setEditando(null);
    } catch (err) {
      setError(mensajeApi(err, 'No se pudo guardar la categoría.'));
    }
  };

  const borrar = async (categoria) => {
    if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return;
    setError('');
    setMensaje('');
    try {
      await eliminarCategoria(categoria.id);
      setMensaje(`Categoría "${categoria.nombre}" eliminada.`);
    } catch (err) {
      // Si tiene productos asociados, el backend responde 409 con el motivo
      setError(mensajeApi(err, 'No se pudo eliminar la categoría.'));
    }
  };

  return (
    <PlantillaAdmin titulo="Categorías">
      <div className="mb-3">
        <Button variant="success" onClick={() => abrir('nueva')}>
          + Nueva categoría
        </Button>
      </div>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {cargando ? (
        <div className="alert alert-info">Cargando categorías...</div>
      ) : (
        <div className="table-responsive">
          <Table hover className="align-middle bg-white shadow-sm">
            <thead>
              <tr>
                <th>Categoría</th>
                <th>Descripción</th>
                <th>Productos</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id}>
                  <td>{c.nombre}</td>
                  <td>{c.descripcion}</td>
                  <td>{c.productos}</td>
                  <td className="text-end">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-2"
                      aria-label={`Editar ${c.nombre}`}
                      onClick={() => abrir(c)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      aria-label={`Eliminar ${c.nombre}`}
                      onClick={() => borrar(c)}
                    >
                      Eliminar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {editando && (
        <div className="bg-white shadow-sm rounded p-4 mt-3" style={{ maxWidth: 420 }}>
          <h2 className="h5 mb-3">
            {editando === 'nueva' ? 'Nueva categoría' : `Editar "${editando.nombre}"`}
          </h2>
          <Form noValidate onSubmit={guardar}>
            <InputTexto
              id="categoria-nombre"
              label="Nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              error={errorNombre}
            />
            <InputTexto
              id="categoria-descripcion"
              label="Descripción"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
            <BotonSubmit texto="Guardar" variante="success" />
            <Button
              variant="outline-secondary"
              className="w-100 mt-2"
              onClick={() => setEditando(null)}
            >
              Cancelar
            </Button>
          </Form>
        </div>
      )}
    </PlantillaAdmin>
  );
}

export default AdminCategorias;
