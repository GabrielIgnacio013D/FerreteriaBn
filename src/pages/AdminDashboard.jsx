import { useEffect, useState } from 'react';
import { Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import { useProductos } from '../context/ProductosContext';
import { listarPedidos } from '../services/pedidoService';
import { listarUsuariosApi } from '../services/usuariosApi';
import { productosCriticos, ventasTotales } from '../utils/reportes';
import { formatearPrecio } from '../utils/formato';
import { mensajeApi } from '../utils/mensajeApi';
import { useTituloPagina } from '../hooks/useTituloPagina';

function AdminDashboard() {
  const navigate = useNavigate();
  const { productos } = useProductos();
  const [pedidos, setPedidos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState('');
  useTituloPagina('Dashboard');

  // Las solicitudes y los usuarios se piden juntos a la API
  useEffect(() => {
    let activo = true;
    Promise.all([listarPedidos(), listarUsuariosApi()])
      .then(([listaPedidos, listaUsuarios]) => {
        if (!activo) return;
        setPedidos(listaPedidos);
        setUsuarios(listaUsuarios);
      })
      .catch((err) => activo && setError(mensajeApi(err, 'No se pudieron cargar los datos.')));
    return () => {
      activo = false;
    };
  }, []);

  const tarjetas = [
    { titulo: 'Productos', valor: productos.length, ruta: '/admin/productos' },
    { titulo: 'Solicitudes', valor: pedidos.length, ruta: '/admin/solicitudes' },
    { titulo: 'Usuarios', valor: usuarios.length, ruta: '/admin/usuarios' },
    { titulo: 'Ítems críticos', valor: productosCriticos(productos).length, ruta: '/admin/criticos' },
    { titulo: 'Ventas totales', valor: formatearPrecio(ventasTotales(pedidos)), ruta: '/admin/reportes' },
  ];

  return (
    <PlantillaAdmin titulo="Dashboard">
      {error && <div className="alert alert-danger">{error}</div>}
      <Row className="g-4">
        {tarjetas.map((t) => (
          <Col md={6} xl={4} key={t.titulo}>
            <Card className="shadow-sm border-0 h-100">
              <Card.Body className="d-flex flex-column">
                <Card.Subtitle className="text-muted mb-2">{t.titulo}</Card.Subtitle>
                <p className="display-6 fw-bold text-primary">{t.valor}</p>
                <Button
                  variant="outline-primary"
                  size="sm"
                  className="mt-auto align-self-start"
                  onClick={() => navigate(t.ruta)}
                >
                  Ver detalle
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </PlantillaAdmin>
  );
}

export default AdminDashboard;
