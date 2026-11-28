// DTO de entrada: arman el cuerpo que exige la API a partir de los datos del formulario.
export function loginRequestDto({ email, password }) {
  return { correo: email.trim(), password };
}

export function registroRequestDto({ nombre, email, clave }) {
  return { nombre: nombre.trim(), correo: email.trim(), password: clave };
}

export function crearUsuarioRequestDto({ nombre, email, clave, rol }) {
  return {
    nombre: nombre.trim(),
    correo: email.trim(),
    password: clave,
    rol: rol.toUpperCase(),
  };
}

// La contraseña solo viaja si se escribió una nueva
export function actualizarUsuarioRequestDto({ nombre, email, clave, rol }, activo) {
  const dto = {
    nombre: nombre.trim(),
    correo: email.trim(),
    rol: rol.toUpperCase(),
    activo,
  };
  if (clave) dto.password = clave;
  return dto;
}

// DTO de salida: adapta lo que responde la API a lo que usa la interfaz.
export function usuarioResponseDto(usuario) {
  return {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.correo,
    rol: String(usuario.rol).toLowerCase(),
    activo: usuario.activo,
  };
}
