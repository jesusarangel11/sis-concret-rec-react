/**
 * Campo de formulario reutilizable con etiqueta, ayuda y mensaje de error.
 * @param {{etiqueta: string, id: string, error?: string, ayuda?: string, children: JSX.Element}} props
 */
export default function Campo({ etiqueta, id, error, ayuda, children }) {
  return (
    <div className={`campo ${error ? 'error' : ''}`}>
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {ayuda && !error && <small className="ayuda">{ayuda}</small>}
      {error && <small className="mensaje-error" role="alert">{error}</small>}
    </div>
  )
}
