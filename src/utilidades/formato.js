/** Funciones de formato reutilizables en las vistas. */

/** Convierte AAAA-MM-DD en DD/MM/AAAA. */
export const formatearFecha = (iso) => (iso ? iso.split('-').reverse().join('/') : '')

/** Número con separador de miles colombiano y decimales fijos. */
export const formatearNumero = (valor, decimales = 1) =>
  Number(valor).toLocaleString('es-CO', { minimumFractionDigits: decimales, maximumFractionDigits: decimales })

/** Área de la sección de la probeta: A = π·d²/4 (mm²). */
export const calcularArea = (diametroMm) => (Math.PI * diametroMm ** 2) / 4

/** Fecha de hoy en formato AAAA-MM-DD (para limitar los campos de fecha). */
export const hoyIso = () => new Date().toISOString().slice(0, 10)
