import { useState } from 'react';
import { Table, Button, Badge } from 'react-bootstrap';
import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import { useProductos } from '../context/ProductosContext';
import { productosCriticos } from '../utils/reportes';
import { mensajeApi } from '../utils/mensajeApi';
import { useTituloPagina } from '../hooks/useTituloPagina';

function AdminCriticos() {
  const { productos, cargando, actualizarStock } = useProductos();
  const [error, setError] = useState('');
  useTituloPagina('Ítems críticos');

  const criticos = productosCriticos(productos);

  const reponer = async (producto) => {
    setError('');
    try {
      await actualizarStock(producto.id, producto.stock + 10);
    } catch (err) {
      setError(mensajeApi(err, 'No se pudo reponer el stock.'));
    }
  };

  return (
    <PlantillaAdmin titulo="Ítems críticos">
      <p className="text-muted">Productos con stock igual o menor a su stock crítico.</p>
      {error && <div className="alert alert-danger">{error}</div>}
      {cargando ? (
        <div className="alert alert-info">Cargando productos...</div>
      ) : criticos.length === 0 ? (
        <div className="alert alert-success">No hay productos con poco stock.</div>
      ) : (
        <div className="table-responsive">
          <Table hover className="align-middle bg-white shadow-sm">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Stock</th>
                <th>Crítico</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {criticos.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre}</td>
                  <td>{p.categoria}</td>
                  <td>
                    <Badge bg={p.stock === 0 ? 'danger' : 'warning'} text={p.stock === 0 ? undefined : 'dark'}>
                      {p.stock}
                    </Badge>
                  </td>
                  <td>{p.stock_critico}</td>
                  <td className="text-end">
                    <Button
                      variant="outline-success"
                      size="sm"
                      aria-label={`Reponer ${p.nombre}`}
                      onClick={() => reponer(p)}
                    >
                      Reponer +10
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
    </PlantillaAdmin>
  );
}

export default AdminCriticos;
