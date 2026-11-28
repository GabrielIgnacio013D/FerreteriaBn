import { useEffect, useState } from 'react';
import { Table, Button } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import { obtenerPedido } from '../services/pedidoService';
import { formatearPrecio } from '../utils/formato';
import { mensajeApi } from '../utils/mensajeApi';
import { useTituloPagina } from '../hooks/useTituloPagina';

function AdminSolicitudDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pedido, setPedido] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  useTituloPagina(pedido ? `Comprobante N° ${pedido.id}` : 'Comprobante');

  useEffect(() => {
    let activo = true;
    obtenerPedido(id)
      .then((datos) => activo && setPedido(datos))
      .catch((err) => activo && setError(mensajeApi(err, 'No se pudo cargar la solicitud.')))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [id]);

  if (cargando) {
    return (
      <PlantillaAdmin titulo="Comprobante">
        <div className="alert alert-info">Cargando solicitud...</div>
      </PlantillaAdmin>
    );
  }

  if (!pedido) {
    return (
      <PlantillaAdmin titulo="Comprobante">
        <div className="alert alert-warning">{error || 'Solicitud no encontrada.'}</div>
        <Button onClick={() => navigate('/admin/solicitudes')}>Volver</Button>
      </PlantillaAdmin>
    );
  }

  return (
    <PlantillaAdmin titulo={`Comprobante N° ${pedido.id}`}>
      <div className="bg-white shadow-sm rounded p-4">
        <p className="mb-1"><strong>Fecha:</strong> {new Date(pedido.creado_en).toLocaleString('es-CL')}</p>
        <p className="mb-1"><strong>Cliente:</strong> {pedido.cliente.nombre}</p>
        <p className="mb-1"><strong>Correo:</strong> {pedido.cliente.correo}</p>
        <p className="mb-3"><strong>Entrega o retiro:</strong> {pedido.direccion}</p>

        <Table>
          <thead>
            <tr><th>Producto</th><th>Cantidad</th><th>Subtotal</th></tr>
          </thead>
          <tbody>
            {pedido.items.map((item) => (
              <tr key={item.producto_id}>
                <td>{item.nombre}</td>
                <td>{item.cantidad}</td>
                <td>{formatearPrecio(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </Table>

        <h2 className="h5 text-end">Total: {formatearPrecio(pedido.total)}</h2>
        <p className="text-end">Estado: <strong>{pedido.estado}</strong></p>
      </div>
      <div className="mt-3">
        <Button variant="outline-primary" className="me-2" onClick={() => navigate('/admin/solicitudes')}>
          ← Volver
        </Button>
        <Button variant="secondary" onClick={() => window.print()}>
          Imprimir
        </Button>
      </div>
    </PlantillaAdmin>
  );
}

export default AdminSolicitudDetalle;
