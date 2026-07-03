const AUTH_ERROR_MESSAGES = {
  'auth/invalid-email': 'El correo no es valido.',
  'auth/user-disabled': 'Esta cuenta ha sido deshabilitada.',
  'auth/user-not-found': 'Correo o contrasena incorrectos.',
  'auth/wrong-password': 'Correo o contrasena incorrectos.',
  'auth/invalid-credential': 'Correo o contrasena incorrectos.',
  'auth/too-many-requests': 'Demasiados intentos. Intenta mas tarde.',
  'auth/network-request-failed': 'Error de red. Revisa tu conexion.',
  'auth/invalid-api-key': 'Error de configuracion. Contacta al administrador.',
}

export function getAuthErrorMessage(error) {
  if (!error?.code) {
    return 'Ocurrio un error al iniciar sesion.'
  }

  return AUTH_ERROR_MESSAGES[error.code] ?? 'Ocurrio un error al iniciar sesion.'
}
