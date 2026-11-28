import { useState } from 'react';
import { Row, Col, Card, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import PlantillaPublica from '../components/templates/PlantillaPublica';
import InputTexto from '../components/atoms/InputTexto';
import BotonSubmit from '../components/atoms/BotonSubmit';
import { registrar } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { registroRequestDto, loginRequestDto } from '../dto/usuario.dto';
import { obtenerMensajeError } from '../utils/errores';
import {
  validarObligatorio,
  validarEmail,
  validarClave,
  validarConfirmacion,
} from '../utils/validaciones';
import { useTituloPagina } from '../hooks/useTituloPagina';

function Registro() {
  const navigate = useNavigate();
  const { iniciarSesion } = useAuth();
  useTituloPagina('Crear cuenta');

  const [datos, setDatos] = useState({ nombre: '', email: '', clave: '', confirmar: '' });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState('');

  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value });

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setErrorApi('');

    const nuevos = {
      nombre: validarObligatorio(datos.nombre, 'El nombre'),
      email: validarEmail(datos.email),
      clave: validarClave(datos.clave),
      confirmar: validarConfirmacion(datos.clave, datos.confirmar),
    };
    setErrores(nuevos);
    if (!Object.values(nuevos).every((m) => m === '')) return;

    try {
      // El rol lo asigna el servidor (CLIENTE); después se inicia sesión con las mismas credenciales
      await registrar(registroRequestDto(datos));
      await iniciarSesion(loginRequestDto({ email: datos.email, password: datos.clave }));
      navigate('/menu');
    } catch (err) {
      const mensaje = obtenerMensajeError(err);
      if (err.response?.status === 409) {
        setErrores({ ...nuevos, email: mensaje });
      } else {
        setErrorApi(mensaje);
      }
    }
  };

  return (
    <PlantillaPublica>
      <Row className="justify-content-center">
        <Col md={8} lg={5}>
          <Card className="shadow-sm border-0 p-3">
            <Card.Body>
              <h1 className="h3 text-primary fw-bold mb-4 text-center">Crear cuenta</h1>
              {errorApi && (
                <div className="alert alert-danger" role="alert">
                  {errorApi}
                </div>
              )}
              <Form noValidate onSubmit={manejarSubmit}>
                <InputTexto
                  id="registro-nombre"
                  label="Nombre"
                  value={datos.nombre}
                  onChange={cambiar('nombre')}
                  error={errores.nombre}
                />
                <InputTexto
                  id="registro-email"
                  label="Correo"
                  type="email"
                  value={datos.email}
                  onChange={cambiar('email')}
                  error={errores.email}
                />
                <InputTexto
                  id="registro-clave"
                  label="Contraseña"
                  type="password"
                  value={datos.clave}
                  onChange={cambiar('clave')}
                  error={errores.clave}
                />
                <InputTexto
                  id="registro-confirmar"
                  label="Confirmar contraseña"
                  type="password"
                  value={datos.confirmar}
                  onChange={cambiar('confirmar')}
                  error={errores.confirmar}
                />
                <BotonSubmit texto="Crear cuenta" variante="success" />
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </PlantillaPublica>
  );
}

export default Registro;
