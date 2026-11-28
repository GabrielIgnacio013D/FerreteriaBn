import { createContext, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';
import { leerSesion, guardarToken, guardarUsuario, borrarSesion } from '../services/sesion';

const AuthContext = createContext({
  usuario: null,
  verificando: false,
  estaAutenticado: false,
  esAdmin: false,
  iniciarSesion: async () => {
    throw new Error('AuthProvider no está montado');
  },
  cerrarSesion: () => {},
});

export function AuthProvider({ children }) {
  const [sesionInicial] = useState(() => leerSesion());
  const [usuario, setUsuario] = useState(sesionInicial ? sesionInicial.usuario : null);
  const [verificando, setVerificando] = useState(Boolean(sesionInicial));

  // Al cargar o recargar la página: si hay un token guardado, se valida con GET /auth/me.
  useEffect(() => {
    if (!sesionInicial) return undefined;
    let activo = true;
    authService
      .obtenerPerfil()
      .then((perfil) => {
        if (!activo) return;
        guardarUsuario(perfil);
        setUsuario(perfil);
      })
      .catch((error) => {
        // Solo se cierra la sesión si el servidor rechazó el token
        if (activo && error.response && error.response.status === 401) {
          borrarSesion();
          setUsuario(null);
        }
      })
      .finally(() => {
        if (activo) setVerificando(false);
      });
    return () => {
      activo = false;
    };
  }, [sesionInicial]);

  // Si una solicitud recibe 401 con la sesión abierta, el interceptor avisa y se cierra la sesión.
  useEffect(() => {
    const alExpirar = () => setUsuario(null);
    window.addEventListener('sesion-expirada', alExpirar);
    return () => window.removeEventListener('sesion-expirada', alExpirar);
  }, []);

  const iniciarSesion = async (dto) => {
    const { accessToken } = await authService.login(dto);
    guardarToken(accessToken);
    try {
      const perfil = await authService.obtenerPerfil();
      guardarUsuario(perfil);
      setUsuario(perfil);
      return perfil;
    } catch (error) {
      borrarSesion();
      throw error;
    }
  };

  const cerrarSesion = () => {
    borrarSesion();
    setUsuario(null);
  };

  const valor = {
    usuario,
    verificando,
    estaAutenticado: Boolean(usuario),
    esAdmin: usuario?.rol === 'ADMIN',
    iniciarSesion,
    cerrarSesion,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
