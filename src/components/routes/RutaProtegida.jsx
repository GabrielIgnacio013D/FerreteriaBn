import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Container, Spinner } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';

// Protege rutas del frontend. Sin sesión -> /login; con sesión pero sin el rol pedido -> /sin-permiso.
// Se puede usar envolviendo una página o como ruta de diseño (con <Outlet />).
// Importante: esto solo mejora la experiencia; el backend vuelve a comprobar el JWT y el rol en cada solicitud.
function RutaProtegida({ rol, children }) {
  const { usuario, verificando } = useAuth();
  const ubicacion = useLocation();

  if (verificando) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status" />
        <p className="mt-3">Verificando sesión...</p>
      </Container>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  }

  if (rol && usuario.rol !== rol) {
    return <Navigate to="/sin-permiso" replace />;
  }

  return children ?? <Outlet />;
}

export default RutaProtegida;
