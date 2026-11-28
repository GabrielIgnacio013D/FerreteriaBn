import { useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import TarjetaLogin from '../components/organisms/TarjetaLogin';
import { useAuth } from '../context/AuthContext';
import { loginRequestDto } from '../dto/usuario.dto';
import { obtenerMensajeError } from '../utils/errores';
import { useTituloPagina } from '../hooks/useTituloPagina';

function Login() {
  const navigate = useNavigate();
  const ubicacion = useLocation();
  const { iniciarSesion } = useAuth();
  const [error, setError] = useState('');
  useTituloPagina('Iniciar sesión');

  // La contraseña viaja al backend, que la verifica y devuelve el JWT
  const manejarEnviar = async ({ email, password }) => {
    setError('');
    try {
      await iniciarSesion(loginRequestDto({ email, password }));
      navigate(ubicacion.state?.desde ?? '/menu');
    } catch (err) {
      setError(obtenerMensajeError(err));
    }
  };

  return (
    <main className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} sm={8} md={6} lg={4}>
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}
            <TarjetaLogin onEnviar={manejarEnviar} />
          </Col>
        </Row>
      </Container>
    </main>
  );
}

export default Login;
