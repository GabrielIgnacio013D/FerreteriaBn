import { useEffect, useState } from 'react';
import { Table, Button, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import { listarPedidos, cambiarEstadoPedido, TRANSICIONES } from '../services/pedidoService';
import { useProductos } from '../context/ProductosContext';
import { formatearPrecio } from '../utils/formato';
import { mensajeApi } from '../utils/mensajeApi';
import { useTituloPagina } from '../hooks/useTituloPagina';

function AdminSolicitudes() {
  const navigate = useNavigate();
  const { recargar } = useProductos();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  useTituloPagina('Solicitudes');

  useEffect(() => {
    let activo = true;
    listarPedidos()
      .then((datos) => activo && setPedidos(datos))
      .catch((err) => activo && setError(mensajeApi(err, 'No se pudieron cargar las solicitudes.')))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, []);

  const cambiarEstado = async (id, estado) => {
    setError('');
    try {
      await cambiarEstadoPedido(id, estado);
      setPedidos(await listarPedidos());
      // Confirmar o cancelar mueve el stock, así que se refresca el catálogo
      await recargar();
    } catch (err) {
      // Ej.: 409 "Stock insuficiente para ... no se puede confirmar"
      setError(mensajeApi(err, 'No se pudo cambiar el estado.'));
    }
  };

  return (
    <PlantillaAdmin titulo="Solicitudes">
      {error && <div className="alert alert-danger">{error}</div>}
      {cargando ? (
        <div className="alert alert-info">Cargando solicitudes...</div>
      ) : pedidos.length === 0 ? (
        <div className="alert alert-info">Aún no hay solicitudes.</div>
      ) : (
        <div className="table-responsive">
          <Table hover className="align-middle bg-white shadow-sm">
            <thead>
              <tr>
                <th>N°</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Total</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((p) => {
                const opciones = [p.estado, ...TRANSICIONES[p.estado]];
                return (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{new Date(p.creado_en).toLocaleDateString('es-CL')}</td>
                    <td>{p.cliente.nombre}</td>
                    <td>{formatearPrecio(p.total)}</td>
                    <td>
                      {/* Solo se ofrecen el estado actual y las transiciones que el backend acepta */}
                      <Form.Select
                        size="sm"
                        aria-label={`Estado de la solicitud ${p.id}`}
                        value={p.estado}
                        disabled={opciones.length === 1}
                        onChange={(e) => cambiarEstado(p.id, e.target.value)}
                      >
                        {opciones.map((estado) => (
                          <option key={estado} value={estado}>{estado}</option>
                        ))}
                      </Form.Select>
                    </td>
                    <td className="text-end">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => navigate(`/admin/solicitudes/${p.id}`)}
                      >
                        Comprobante
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </div>
      )}
    </PlantillaAdmin>
  );
}

export default AdminSolicitudes;
