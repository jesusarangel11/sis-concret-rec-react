import { useCallback, useEffect, useState } from 'react'
import Campo from '../componentes/Campo'
import Alerta from '../componentes/Alerta'
import EtiquetaEstado from '../componentes/EtiquetaEstado'
import { api } from '../servicios/api'
import { calcularArea, formatearFecha, formatearNumero, hoyIso } from '../utilidades/formato'

const VACIO = { porcentaje_vidrio: '10', edad_ensayo_dias: '28', consecutivo: '', fecha_colado: '', diametro_mm: '150' }

/** HU-02 a HU-05: registrar, consultar, filtrar y eliminar probetas. */
export default function Probetas() {
  const [probetas, setProbetas] = useState([])
  const [formulario, setFormulario] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState({ tipo: '', texto: '' })
  const [filtroVidrio, setFiltroVidrio] = useState('')
  const [busqueda, setBusqueda] = useState('')

  const cargar = useCallback(() => {
    api.listarProbetas(filtroVidrio ? { vidrio: filtroVidrio } : {})
      .then((r) => setProbetas(r.probetas))
      .catch((e) => setAviso({ tipo: 'error', texto: e.message }))
  }, [filtroVidrio])

  useEffect(() => { cargar() }, [cargar])

  // El código QR se arma con el % de vidrio, la edad y el consecutivo
  const codigo = `P-${formulario.porcentaje_vidrio}-${formulario.edad_ensayo_dias}-${formulario.consecutivo ? formulario.consecutivo.padStart(2, '0') : '__'}`
  const diametro = Number(formulario.diametro_mm)

  const validar = () => {
    const nuevos = {}
    if (!/^\d{1,2}$/.test(formulario.consecutivo) || Number(formulario.consecutivo) < 1)
      nuevos.consecutivo = 'Número entre 1 y 99.'
    if (!formulario.fecha_colado) nuevos.fecha_colado = 'Seleccione la fecha de colado.'
    else if (formulario.fecha_colado > hoyIso()) nuevos.fecha_colado = 'La fecha no puede ser futura.'
    if (!(diametro >= 50 && diametro <= 200)) nuevos.diametro_mm = 'Entre 50 y 200 mm.'
    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const registrar = async (e) => {
    e.preventDefault()
    if (!validar()) return
    try {
      await api.crearProbeta({
        codigo_qr: codigo,
        porcentaje_vidrio: Number(formulario.porcentaje_vidrio),
        edad_ensayo_dias: Number(formulario.edad_ensayo_dias),
        fecha_colado: formulario.fecha_colado,
        diametro_mm: diametro,
      })
      setAviso({ tipo: 'exito', texto: `Probeta ${codigo} registrada correctamente.` })
      setFormulario(VACIO)
      cargar()
    } catch (error) {
      setErrores(error.errores ?? {})
      setAviso({ tipo: 'error', texto: error.message })
    }
  }

  const eliminar = async (codigoQr) => {
    if (!window.confirm(`¿Eliminar la probeta ${codigoQr}?`)) return
    try {
      await api.eliminarProbeta(codigoQr)
      setAviso({ tipo: 'exito', texto: `Probeta ${codigoQr} eliminada.` })
      cargar()
    } catch (error) {
      setAviso({ tipo: 'error', texto: error.message })
    }
  }

  const cambiar = (e) => setFormulario({ ...formulario, [e.target.name]: e.target.value })
  const visibles = probetas.filter((p) => p.codigo_qr.includes(busqueda.trim().toUpperCase()))

  return (
    <>
      <section className="tarjeta">
        <h2>Nueva probeta</h2>
        <Alerta tipo={aviso.tipo} alCerrar={() => setAviso({ tipo: '', texto: '' })}>{aviso.texto}</Alerta>
        <form onSubmit={registrar} noValidate>
          <div className="rejilla-form">
            <Campo etiqueta="% de vidrio" id="porcentaje_vidrio">
              <select id="porcentaje_vidrio" name="porcentaje_vidrio" value={formulario.porcentaje_vidrio} onChange={cambiar}>
                {[0, 5, 10, 15].map((p) => <option key={p} value={p}>{p} %</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Edad de ensayo" id="edad_ensayo_dias">
              <select id="edad_ensayo_dias" name="edad_ensayo_dias" value={formulario.edad_ensayo_dias} onChange={cambiar}>
                {[7, 14, 28].map((d) => <option key={d} value={d}>{d} días</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Consecutivo" id="consecutivo" error={errores.consecutivo} ayuda={`Código: ${codigo}`}>
              <input id="consecutivo" name="consecutivo" inputMode="numeric" maxLength={2}
                value={formulario.consecutivo} onChange={cambiar} />
            </Campo>
            <Campo etiqueta="Fecha de colado" id="fecha_colado" error={errores.fecha_colado}>
              <input id="fecha_colado" name="fecha_colado" type="date" max={hoyIso()}
                value={formulario.fecha_colado} onChange={cambiar} />
            </Campo>
            <Campo etiqueta="Diámetro (mm)" id="diametro_mm" error={errores.diametro_mm}
              ayuda={diametro > 0 ? `Área: ${formatearNumero(calcularArea(diametro))} mm²` : ''}>
              <input id="diametro_mm" name="diametro_mm" type="number" step="0.1"
                value={formulario.diametro_mm} onChange={cambiar} />
            </Campo>
          </div>
          <button className="boton">Registrar probeta</button>
        </form>
      </section>

      <section className="tarjeta">
        <h2>Probetas registradas ({visibles.length})</h2>
        <div className="filtros">
          <input aria-label="Buscar por código" placeholder="Buscar por código…" value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)} />
          <select aria-label="Filtrar por % de vidrio" value={filtroVidrio} onChange={(e) => setFiltroVidrio(e.target.value)}>
            <option value="">Todos los %</option>
            {[0, 5, 10, 15].map((p) => <option key={p} value={p}>{p} % vidrio</option>)}
          </select>
        </div>
        <div className="tabla-contenedor">
          <table>
            <thead>
              <tr><th>Código</th><th>% vidrio</th><th>Edad</th><th>Colado</th><th>Ensayo</th><th>Área (mm²)</th><th>Estado</th><th></th></tr>
            </thead>
            <tbody>
              {visibles.map((p) => (
                <tr key={p.codigo_qr}>
                  <td><b>{p.codigo_qr}</b></td>
                  <td>{p.porcentaje_vidrio} %</td>
                  <td>{p.edad_ensayo_dias} d</td>
                  <td>{formatearFecha(p.fecha_colado)}</td>
                  <td>{formatearFecha(p.fecha_ensayo_programada)}</td>
                  <td>{formatearNumero(p.area_mm2)}</td>
                  <td><EtiquetaEstado estado={p.estado} /></td>
                  <td><button className="boton boton--peq boton--peligro" onClick={() => eliminar(p.codigo_qr)}>Eliminar</button></td>
                </tr>
              ))}
              {visibles.length === 0 && <tr><td colSpan={8}>No hay probetas para mostrar.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
