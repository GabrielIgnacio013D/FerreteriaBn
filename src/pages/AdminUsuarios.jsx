import { useEffect, useState } from 'react';
import { Row, Col, Card, Table, Button, Badge } from 'react-bootstrap';
import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import FormularioUsuario from '../components/organisms/FormularioUsuario';
import {
  listarUsuariosApi,
  crearUsuarioApi,
  actualizarUsuarioApi,
  desactivarUsuarioApi,
} from '../services/usuariosApi';
import {
  crearUsuarioRequestDto,
  actualizarUsuarioRequestDto,
  usuarioResponseDto,
} from '../dto/usuario.dto';
import { obtenerMensajeError } from '../utils/errores';
import { useAuth } from '../context/AuthContext';
import { useTituloPagina } from '../hooks/useTituloPagina';

function AdminUsuarios() {
  const { usuario: sesion } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(null); // null, 'nuevo' o un usuario
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  useTituloPagina('Usuarios');

  // GET /api/usuarios: el DTO de salida adapta cada usuario a lo que usa la interfaz
  const cargar = async () => {
    try {
      const datos = await listarUsuariosApi();
      setUsuarios(datos.map(usuarioResponseDto));
    } catch (err) {
      setError(obtenerMensajeError(err));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const esPropio = (u) => sesion && u.id === sesion.id;

  const abrirFormulario = (valor) => {
    setMensaje('');
    setError('');
    setEditando(valor);
  };

  // POST /api/usuarios (nuevo) o PUT /api/usuarios/:id (editar). El backend valida de nuevo.
  const guardar = async (datos) => {
    setError('');
    setMensaje('');
    try {
      if (editando === 'nuevo') {
        await crearUsuarioApi(crearUsuarioRequestDto(datos));
        setMensaje('Usuario creado correctamente.');
      } else {
        await actualizarUsuarioApi(editando.id, actualizarUsuarioRequestDto(datos, editando.activo));
        setMensaje('Usuario actualizado correctamente.');
      }
      await cargar();
      setEditando(null);
    } catch (err) {
      setError(obtenerMensajeError(err));
    }
  };

  // DELETE /api/usuarios/:id: no borra el registro, lo desactiva
  const desactivar = async (u) => {
    if (!window.confirm(`¿Seguro que quieres desactivar a ${u.nombre}?`)) return;
    setError('');
    setMensaje('');
    try {
      await desactivarUsuarioApi(u.id);
      setMensaje('Usuario desactivado correctamente.');
      await cargar();
    } catch (err) {
      setError(obtenerMensajeError(err));
    }
  };

  const reactivar = async (u) => {
    setError('');
    setMensaje('');
    try {
      await actualizarUsuarioApi(u.id, actualizarUsuarioRequestDto(u, true));
      setMensaje('Usuario reactivado correctamente.');
      await cargar();
    } catch (err) {
      setError(obtenerMensajeError(err));
    }
  };

  return (
    <PlantillaAdmin titulo="Usuarios">
      <div className="mb-3">
        <Button variant="success" onClick={() => abrirFormulario('nuevo')}>
          + Nuevo usuario
        </Button>
      </div>

      {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <Row className="g-4">
        <Col lg={editando ? 8 : 12}>
          {cargando ? (
            <p role="status">Cargando usuarios...</p>
          ) : usuarios.length === 0 ? (
            <div className="alert alert-info">No hay usuarios registrados.</div>
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle bg-white shadow-sm">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u.id}>
                      <td>{u.nombre}</td>
                      <td>{u.email}</td>
                      <td>{u.rol === 'admin' ? 'Administrador' : 'Cliente'}</td>
                      <td>
                        <Badge bg={u.activo ? 'success' : 'secondary'}>
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </td>
                      <td className="text-end text-nowrap">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-1"
                          onClick={() => abrirFormulario(u)}
                        >
                          Editar
                        </Button>
                        {u.activo && !esPropio(u) && (
                          <Button variant="outline-danger" size="sm" onClick={() => desactivar(u)}>
                            Desactivar
                          </Button>
                        )}
                        {!u.activo && (
                          <Button variant="outline-success" size="sm" onClick={() => reactivar(u)}>
                            Reactivar
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Col>

        {editando && (
          <Col lg={4}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                <h2 className="h5 mb-3">{editando === 'nuevo' ? 'Nuevo usuario' : 'Editar usuario'}</h2>
                <FormularioUsuario
                  key={editando === 'nuevo' ? 'nuevo' : editando.id}
                  usuario={editando === 'nuevo' ? null : editando}
                  onGuardar={guardar}
                  onCancelar={() => setEditando(null)}
                />
              </Card.Body>
            </Card>
          </Col>
        )}
      </Row>
    </PlantillaAdmin>
  );
}

export default AdminUsuarios;
