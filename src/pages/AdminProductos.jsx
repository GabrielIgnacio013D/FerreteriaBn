import { useState } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useProductos } from '../context/ProductosContext';
import { useTituloPagina } from '../hooks/useTituloPagina';
import { mensajeApi } from '../utils/mensajeApi';
import TablaProductos from '../components/organisms/TablaProductos';
import FormularioProducto from '../components/organisms/FormularioProducto';

function AdminProductos() {
  const { productos, categorias, cargando, crear, actualizar, eliminar } = useProductos();
  const navigate = useNavigate();
  useTituloPagina('Administrar productos');

  // null = formulario cerrado, 'nuevo' = creando, objeto producto = editando
  const [editando, setEditando] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const guardar = async (dto) => {
    setError('');
    try {
      if (editando === 'nuevo') {
        await crear(dto);
        setMensaje('Producto creado correctamente.');
      } else {
        await actualizar(editando.id, dto);
        setMensaje('Producto actualizado correctamente.');
      }
      setEditando(null);
    } catch (err) {
      setError(mensajeApi(err, 'No se pudo guardar el producto.'));
    }
  };

  const borrar = async (id) => {
    if (!window.confirm('¿Seguro que quieres eliminar este producto?')) return;
    setError('');
    try {
      await eliminar(id);
      setMensaje('Producto eliminado correctamente.');
    } catch (err) {
      setError(mensajeApi(err, 'No se pudo eliminar el producto.'));
    }
  };

  return (
    <main className="bg-light min-vh-100 py-5">
      <Container>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="h2 text-primary fw-bold mb-0">Administrar productos</h1>
          <div>
            <Button variant="outline-primary" className="me-2" onClick={() => navigate('/menu')}>
              ← Menú
            </Button>
            <Button
              variant="success"
              onClick={() => {
                setMensaje('');
                setError('');
                setEditando('nuevo');
              }}
            >
              + Nuevo producto
            </Button>
          </div>
        </div>

        {mensaje && <div className="alert alert-success">{mensaje}</div>}
        {error && <div className="alert alert-danger">{error}</div>}

        <Row className="g-4">
          <Col lg={editando ? 8 : 12}>
            {cargando ? (
              <div className="alert alert-info">Cargando productos...</div>
            ) : (
              <TablaProductos
                productos={productos}
                onEditar={(p) => {
                  setMensaje('');
                  setError('');
                  setEditando(p);
                }}
                onEliminar={borrar}
              />
            )}
          </Col>

          {editando && (
            <Col lg={4}>
              <Card className="shadow-sm border-0">
                <Card.Body>
                  <h2 className="h5 mb-3">
                    {editando === 'nuevo' ? 'Nuevo producto' : 'Editar producto'}
                  </h2>
                  <FormularioProducto
                    key={editando === 'nuevo' ? 'nuevo' : editando.id}
                    producto={editando === 'nuevo' ? null : editando}
                    categorias={categorias}
                    onGuardar={guardar}
                    onCancelar={() => setEditando(null)}
                  />
                </Card.Body>
              </Card>
            </Col>
          )}
        </Row>
      </Container>
    </main>
  );
}

export default AdminProductos;
