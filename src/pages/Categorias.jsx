import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useProductos } from '../context/ProductosContext';
import { useTituloPagina } from '../hooks/useTituloPagina';

function Categorias() {
  const { categorias, cargando, error } = useProductos();
  const navigate = useNavigate();
  useTituloPagina('Categorías');

  return (
    <Container as="main" className="py-5">
      <h1 className="h2 mb-4">Categorías</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      {cargando ? (
        <div className="alert alert-info">Cargando categorías...</div>
      ) : (
        <Row className="g-4">
          {categorias.map((cat) => (
            <Col xs={12} sm={6} lg={4} key={cat.id}>
              <Card className="h-100 shadow-sm">
                <Card.Body className="d-flex flex-column">
                  <Card.Title>{cat.nombre}</Card.Title>
                  {cat.descripcion && <Card.Text>{cat.descripcion}</Card.Text>}
                  <Card.Text className="text-muted">{cat.productos} producto(s)</Card.Text>
                  <Button
                    className="mt-auto"
                    onClick={() => navigate('/productos', { state: { categoria: cat.nombre } })}
                  >
                    Ver productos
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}

export default Categorias;
