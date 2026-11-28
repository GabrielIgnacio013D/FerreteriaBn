// Convierte un error de Axios en un mensaje para mostrar en pantalla (sin alert()).
export function obtenerMensajeError(error) {
  if (error?.response) {
    const datos = error.response.data;
    if (datos && typeof datos.error === 'string') return datos.error;
    if (error.response.status === 403) return 'No tienes permiso para realizar esta acción.';
    if (error.response.status === 401) return 'Tu sesión venció. Vuelve a iniciar sesión.';
    return `La API respondió con un error (${error.response.status}).`;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'La API tardó demasiado. Revisa su estado antes de volver a intentar.';
  }
  return 'No fue posible contactar la API. Revisa la conexión, su dirección y CORS.';
}
