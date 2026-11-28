import { useEffect, useState } from 'react';
import { Table, Button } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import { listarUsuariosApi } from '../services/usuariosApi';
import { listarPedidos } from '../services/pedidoService';
import { pedidosDeUsuario } from '../utils/reportes';
import { formatearPrecio } from '../utils/formato';
import { mensajeApi } from '../utils/mensajeApi';
import { useTituloPagina } from '../hooks/useTituloPagina';

function AdminHistorial() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  useTituloPagina('Historial de solicitudes');

  useEffect(() => {
    let activo = true;
    Promise.all([listarUsuariosApi(), listarPedidos()])
      .then(([usuarios, todas]) => {
        if (!activo) return;
        setUsuario(usuarios.find((u) => u.id === Number(id)) ?? null);
        setPedidos(pedidosDeUsuario(todas, id));
      })
      .catch((err) => activo && setError(mensajeApi(err, 'No se pudo cargar el historial.')))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [id]);

  if (cargando) {
    return (
      <PlantillaAdmin titulo="Historial">
        <div className="alert alert-info">Cargando historial...</div>
      </PlantillaAdmin>
    );
  }

  if (!usuario) {
    return (
      <PlantillaAdmin titulo="Historial">
        <div className="alert alert-warning">{error || 'Usuario no encontrado.'}</div>
        <Button onClick={() => navigate('/admin/usuarios')}>Volver</Button>
      </PlantillaAdmin>
    );
  }

  return (
    <PlantillaAdmin titulo={`Historial de ${usuario.nombre}`}>
      {pedidos.length === 0 ? (
        <div className="alert alert-info">Este usuario aún no tiene solicitudes.</div>
      ) : (
        <Table hover className="align-middle bg-white shadow-sm">
          <thead>
            <tr><th>N°</th><th>Fecha</th><th>Total</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {pedidos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{new Date(p.creado_en).toLocaleDateString('es-CL')}</td>
                <td>{formatearPrecio(p.total)}</td>
                <td>{p.estado}</td>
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
            ))}
          </tbody>
        </Table>
      )}
      <Button variant="outline-primary" onClick={() => navigate('/admin/usuarios')}>
        ← Volver a usuarios
      </Button>
    </PlantillaAdmin>
  );
}

export default AdminHistorial;
