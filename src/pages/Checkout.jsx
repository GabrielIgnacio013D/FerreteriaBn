import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import InputTexto from '../components/atoms/InputTexto';
import BotonSubmit from '../components/atoms/BotonSubmit';
import { useCarrito } from '../context/CarritoContext';
import { useProductos } from '../context/ProductosContext';
import { useAuth } from '../context/AuthContext';
import { crearPedido } from '../services/pedidoService';
import { validarObligatorio } from '../utils/validaciones';
import { formatearPrecio } from '../utils/formato';
import { mensajeApi } from '../utils/mensajeApi';
import { useTituloPagina } from '../hooks/useTituloPagina';

function Checkout() {
  const navigate = useNavigate();
  const { items, total, vaciar } = useCarrito();
  const { recargar } = useProductos();
  const { usuario } = useAuth();
  useTituloPagina('Confirmar solicitud');

  const [direccion, setDireccion] = useState('');
  const [errorDireccion, setErrorDireccion] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (items.length === 0) {
    return (
      <Container className="py-5">
        <div className="alert alert-info">No hay productos en tu carrito.</div>
        <Button onClick={() => navigate('/productos')}>Ir a productos</Button>
      </Container>
    );
  }

  // La API identifica al cliente por su token, así que sin sesión no se puede enviar la solicitud
  if (!usuario) {
    return (
      <Container className="py-5">
        <div className="alert alert-warning">Inicia sesión para confirmar tu solicitud.</div>
        <Button onClick={() => navigate('/login')}>Iniciar sesión</Button>
      </Container>
    );
  }

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const mensajeError = validarObligatorio(direccion, 'La dirección');
    setErrorDireccion(mensajeError);
    if (mensajeError) return;

    setEnviando(true);
    try {
      // El servidor valida el stock, fija los precios y calcula el total
      const solicitud = await crearPedido({ direccion: direccion.trim(), items });
      vaciar();
      await recargar();
      navigate(`/resultado/${solicitud.id}`);
    } catch (err) {
      // Ej.: 409 "Stock insuficiente para ... (disponible: N)"
      setError(mensajeApi(err, 'No se pudo registrar la solicitud.'));
      setEnviando(false);
    }
  };

  return (
    <main className="bg-light min-vh-100 py-5">
      <Container>
        <h1 className="h2 text-primary fw-bold mb-4">Confirmar solicitud</h1>
        <Row className="g-4">
          <Col lg={7}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                <h2 className="h5 mb-3">Tus datos</h2>
                <p className="mb-1"><strong>Cliente:</strong> {usuario.nombre}</p>
                <p className="mb-3"><strong>Correo:</strong> {usuario.correo}</p>
                {error && <div className="alert alert-danger">{error}</div>}
                <Form noValidate onSubmit={manejarSubmit}>
                  <InputTexto
                    id="checkout-direccion"
                    label="Dirección de entrega o retiro"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    error={errorDireccion}
                  />
                  <BotonSubmit
                    texto={enviando ? 'Enviando...' : 'Confirmar solicitud'}
                    variante="success"
                  />
                </Form>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={5}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                <h2 className="h5 mb-3">Resumen</h2>
                {items.map((item) => (
                  <div key={item.id} className="d-flex justify-content-between mb-2">
                    <span>
                      {item.nombre} x {item.cantidad}
                    </span>
                    <span>{formatearPrecio(item.precio * item.cantidad)}</span>
                  </div>
                ))}
                <hr />
                <div className="d-flex justify-content-between fw-bold">
                  <span>Total</span>
                  <span>{formatearPrecio(total)}</span>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </main>
  );
}

export default Checkout;
