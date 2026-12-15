import { useState } from 'react'
import Menu from './componentes/Menu'
import Login from './paginas/Login'
import Panel from './paginas/Panel'
import Probetas from './paginas/Probetas'
import Ensayos from './paginas/Ensayos'
import { api, sesion } from './servicios/api'

const PAGINAS = {
  panel: { titulo: 'Panel principal', componente: Panel },
  probetas: { titulo: 'Probetas', componente: Probetas },
  ensayos: { titulo: 'Ensayos de compresión', componente: Ensayos },
}

/**
 * Componente raíz: controla la sesión y la página visible.
 * Si no hay token, solo se muestra el inicio de sesión (protección de rutas).
 * @author Jesús Alberto Rojas Rangel - ADSO Ficha 3336075
 */
export default function App() {
  const [usuario, setUsuario] = useState(sesion.usuario())
  const [pagina, setPagina] = useState('panel')
  const [menuAbierto, setMenuAbierto] = useState(false)

  if (!usuario || !sesion.obtenerToken()) {
    return <Login alIngresar={setUsuario} />
  }

  const salir = async () => {
    try { await api.cerrarSesion() } catch { /* el token ya pudo vencer */ }
    sesion.cerrar()
    setUsuario(null)
  }

  const navegar = (id) => { setPagina(id); setMenuAbierto(false) }
  const { titulo, componente: PaginaActual } = PAGINAS[pagina]

  return (
    <div className="app">
      <Menu paginaActual={pagina} alNavegar={navegar} alSalir={salir} abierto={menuAbierto} />
      <main className="contenido">
        <header className="barra-superior">
          <div>
            <button className="boton boton--secundario boton--peq boton-menu"
              onClick={() => setMenuAbierto(!menuAbierto)} aria-expanded={menuAbierto}>☰ Menú</button>
            <h1>{titulo}</h1>
          </div>
          <p className="usuario">{usuario.nombre} · {usuario.rol}</p>
        </header>
        <PaginaActual key={pagina} />
        <footer className="pie">SIS-CONCRET-REC · Jesús Alberto Rojas Rangel · ADSO Ficha 3336075</footer>
      </main>
    </div>
  )
}
