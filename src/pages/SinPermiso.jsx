import { Container, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useTituloPagina } from '../hooks/useTituloPagina';

function SinPermiso() {
  const navigate = useNavigate();
  useTituloPagina('Sin permiso');

  return (
    <Container className="py-5 text-center">
      <h1 className="h3 text-danger fw-bold">Sin permiso</h1>
      <p className="mb-4">Tu cuenta no tiene permiso para ver esta página.</p>
      <Button onClick={() => navigate('/')}>Volver al inicio</Button>
    </Container>
  );
}

export default SinPermiso;
