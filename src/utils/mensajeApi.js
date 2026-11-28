// Saca de un error de Axios el mensaje que debe leer la persona.
// Si el servidor respondió (400, 403, 409...) se usa su mensaje; si no respondió, no hay conexión.
export function mensajeApi(error, porDefecto = 'Ocurrió un error. Inténtalo nuevamente.') {
  if (!error?.response) return 'No se pudo conectar con el servidor.';
  const datos = error.response.data;
  if (typeof datos === 'string' && datos) return datos;
  const candidato = datos?.mensaje ?? datos?.message ?? datos?.error;
  return typeof candidato === 'string' && candidato ? candidato : porDefecto;
}
