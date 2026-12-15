import { useState } from 'react'
import Campo from '../componentes/Campo'
import Alerta from '../componentes/Alerta'
import { api, sesion } from '../servicios/api'

/** HU-01: pantalla de inicio de sesión con validación en el cliente. */
export default function Login({ alIngresar }) {
  const [datos, setDatos] = useState({ correo: '', clave: '' })
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  const validar = () => {
    const nuevos = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) nuevos.correo = 'Escriba un correo válido.'
    if (datos.clave.length < 6) nuevos.clave = 'La contraseña debe tener mínimo 6 caracteres.'
    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const enviar = async (evento) => {
    evento.preventDefault()
    setMensaje('')
    if (!validar()) return
    setCargando(true)
    try {
      const respuesta = await api.iniciarSesion(datos.correo, datos.clave)
      sesion.guardar(respuesta.token, respuesta.usuario)
      alIngresar(respuesta.usuario)
    } catch (error) {
      setMensaje(error.message ?? 'No fue posible conectar con el servidor.')
    } finally {
      setCargando(false)
    }
  }

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  return (
    <div className="login">
      <section className="login__marca">
        <p>Laboratorio de materiales</p>
        <h1>SIS-CONCRET-REC</h1>
        <p>Control de probetas de concreto con vidrio reciclado y de sus ensayos de resistencia a la compresión a 7, 14 y 28 días.</p>
      </section>
      <section className="login__formulario">
        <form className="tarjeta" onSubmit={enviar} noValidate>
          <h2>Iniciar sesión</h2>
          <Alerta tipo="error">{mensaje}</Alerta>
          <Campo etiqueta="Correo institucional" id="correo" error={errores.correo}>
            <input id="correo" name="correo" type="email" autoComplete="username"
              placeholder="usuario@unipamplona.edu.co" value={datos.correo} onChange={cambiar} />
          </Campo>
          <Campo etiqueta="Contraseña" id="clave" error={errores.clave}>
            <input id="clave" name="clave" type="password" autoComplete="current-password"
              value={datos.clave} onChange={cambiar} />
          </Campo>
          <button className="boton boton--bloque" disabled={cargando}>
            {cargando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      </section>
    </div>
  )
}
