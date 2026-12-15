/** Mensaje de éxito o error que se muestra encima de los formularios. */
export default function Alerta({ tipo = 'exito', children, alCerrar }) {
  if (!children) return null
  return (
    <div className={`alerta alerta--${tipo}`} role="status">
      <span>{children}</span>
      {alCerrar && <button className="alerta__cerrar" onClick={alCerrar} aria-label="Cerrar mensaje">×</button>}
    </div>
  )
}
