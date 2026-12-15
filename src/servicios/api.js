/**
 * Cliente HTTP de la API SIS-CONCRET-REC.
 * Centraliza la URL base, el token de sesión y el manejo de errores.
 * @author Jesús Alberto Rojas Rangel - ADSO Ficha 3336075
 */
const URL_BASE = import.meta.env.VITE_API_URL ?? '/api'
const CLAVE_TOKEN = 'sisconcret_token'

/** Error con el detalle de validación que devuelve la API (campo → mensaje). */
export class ErrorApi extends Error {
  constructor(mensaje, estado, errores = {}) {
    super(mensaje)
    this.estado = estado
    this.errores = errores
  }
}

export const sesion = {
  obtenerToken: () => sessionStorage.getItem(CLAVE_TOKEN),
  guardar: (token, usuario) => {
    sessionStorage.setItem(CLAVE_TOKEN, token)
    sessionStorage.setItem('sisconcret_usuario', JSON.stringify(usuario))
  },
  usuario: () => JSON.parse(sessionStorage.getItem('sisconcret_usuario') ?? 'null'),
  cerrar: () => sessionStorage.clear(),
}

/** Realiza una petición y devuelve el JSON, o lanza ErrorApi si la respuesta no es exitosa. */
async function peticion(ruta, { metodo = 'GET', cuerpo } = {}) {
  const cabeceras = { 'Content-Type': 'application/json' }
  const token = sesion.obtenerToken()
  if (token) cabeceras.Authorization = `Bearer ${token}`

  const respuesta = await fetch(URL_BASE + ruta, {
    method: metodo,
    headers: cabeceras,
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  })
  const datos = await respuesta.json()
  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) sesion.cerrar() // sesión vencida
    throw new ErrorApi(datos.mensaje, respuesta.status, datos.errores)
  }
  return datos
}

export const api = {
  iniciarSesion: (correo, clave) => peticion('/auth/login', { metodo: 'POST', cuerpo: { correo, clave } }),
  cerrarSesion: () => peticion('/auth/logout', { metodo: 'POST', cuerpo: {} }),
  listarProbetas: (filtros = {}) => peticion('/probetas?' + new URLSearchParams(filtros)),
  crearProbeta: (probeta) => peticion('/probetas', { metodo: 'POST', cuerpo: probeta }),
  actualizarProbeta: (codigo, datos) => peticion(`/probetas/${codigo}`, { metodo: 'PUT', cuerpo: datos }),
  eliminarProbeta: (codigo) => peticion(`/probetas/${codigo}`, { metodo: 'DELETE' }),
  listarEnsayos: (resultado = '') => peticion('/ensayos' + (resultado ? `?resultado=${resultado}` : '')),
  registrarEnsayo: (ensayo) => peticion('/ensayos', { metodo: 'POST', cuerpo: ensayo }),
  resumen: () => peticion('/reportes/resumen'),
}
