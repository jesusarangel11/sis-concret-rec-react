const OPCIONES = [
  { id: 'panel', texto: 'Panel principal' },
  { id: 'probetas', texto: 'Probetas' },
  { id: 'ensayos', texto: 'Ensayos de compresión' },
]

/** Menú lateral de navegación. En celular se abre con el botón “Menú”. */
export default function Menu({ paginaActual, alNavegar, alSalir, abierto }) {
  return (
    <nav className={`menu ${abierto ? 'menu--abierto' : ''}`} aria-label="Menú principal">
      <div className="menu__logo">SIS-CONCRET-<span>REC</span></div>
      <ul>
        {OPCIONES.map((opcion) => (
          <li key={opcion.id}>
            <button
              className={paginaActual === opcion.id ? 'activo' : ''}
              aria-current={paginaActual === opcion.id ? 'page' : undefined}
              onClick={() => alNavegar(opcion.id)}
            >
              {opcion.texto}
            </button>
          </li>
        ))}
        <li><button onClick={alSalir}>Cerrar sesión</button></li>
      </ul>
    </nav>
  )
}
