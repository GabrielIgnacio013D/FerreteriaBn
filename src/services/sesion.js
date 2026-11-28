// La sesión se guarda en sessionStorage: sobrevive a una recarga de la página
// y se borra al cerrar la pestaña (a diferencia de localStorage).
const CLAVE_TOKEN = 'ferreteria.token';
const CLAVE_USUARIO = 'ferreteria.usuario';

export function guardarToken(token) {
  sessionStorage.setItem(CLAVE_TOKEN, token);
}

export function guardarUsuario(usuario) {
  sessionStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

export function leerToken() {
  return sessionStorage.getItem(CLAVE_TOKEN);
}

export function leerUsuario() {
  const guardado = sessionStorage.getItem(CLAVE_USUARIO);
  if (guardado === null) return null;
  try {
    return JSON.parse(guardado);
  } catch {
    return null;
  }
}

export function leerSesion() {
  const token = leerToken();
  return token ? { token, usuario: leerUsuario() } : null;
}

export function borrarSesion() {
  sessionStorage.removeItem(CLAVE_TOKEN);
  sessionStorage.removeItem(CLAVE_USUARIO);
}
