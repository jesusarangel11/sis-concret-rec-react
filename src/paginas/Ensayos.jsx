import { useCallback, useEffect, useState } from 'react'
import Campo from '../componentes/Campo'
import Alerta from '../componentes/Alerta'
import EtiquetaEstado from '../componentes/EtiquetaEstado'
import { api } from '../servicios/api'
import { formatearFecha, formatearNumero, hoyIso } from '../utilidades/formato'

/** HU-06: registrar la fuerza máxima de rotura y consultar los resultados. */
export default function Ensayos() {
  const [pendientes, setPendientes] = useState([])
  const [ensayos, setEnsayos] = useState([])
  const [filtro, setFiltro] = useState('')
  const [formulario, setFormulario] = useState({ codigo_qr: '', fecha_ensayo: hoyIso(), fuerza_n: '' })
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState({ tipo: '', texto: '' })

  const cargar = useCallback(() => {
    api.listarProbetas({ estado: 'Pendiente' }).then((r) => setPendientes(r.probetas))
    api.listarEnsayos(filtro).then((r) => setEnsayos(r.ensayos))
  }, [filtro])

  useEffect(() => { cargar() }, [cargar])

  const registrar = async (e) => {
    e.preventDefault()
    const nuevos = {}
    if (!formulario.codigo_qr) nuevos.codigo_qr = 'Seleccione una probeta.'
    if (!(Number(formulario.fuerza_n) > 0)) nuevos.fuerza_n = 'Escriba la fuerza máxima en newtons (mayor que 0).'
    setErrores(nuevos)
    if (Object.keys(nuevos).length) return
    try {
      const r = await api.registrarEnsayo({ ...formulario, fuerza_n: Number(formulario.fuerza_n) })
      const { resistencia_mpa: f, resistencia_requerida_mpa: req, resultado } = r.ensayo
      setAviso({
        tipo: resultado === 'Aprobado' ? 'exito' : 'error',
        texto: `${r.ensayo.codigo_qr}: f = ${formatearNumero(f, 2)} MPa (requerida ${formatearNumero(req, 2)} MPa) → ${resultado}.`,
      })
      setFormulario({ codigo_qr: '', fecha_ensayo: hoyIso(), fuerza_n: '' })
      cargar()
    } catch (error) {
      setErrores(error.errores ?? {})
      setAviso({ tipo: 'error', texto: error.message })
    }
  }

  const cambiar = (e) => setFormulario({ ...formulario, [e.target.name]: e.target.value })

  return (
    <>
      <section className="tarjeta">
        <h2>Registrar ensayo de compresión</h2>
        <p className="ayuda">f = F / A. Criterio: 7 días ≥ 65 % de f'c, 14 días ≥ 90 %, 28 días ≥ 100 % (21 MPa).</p>
        <Alerta tipo={aviso.tipo} alCerrar={() => setAviso({ tipo: '', texto: '' })}>{aviso.texto}</Alerta>
        <form onSubmit={registrar} noValidate>
          <div className="rejilla-form">
            <Campo etiqueta="Probeta pendiente" id="codigo_qr" error={errores.codigo_qr}>
              <select id="codigo_qr" name="codigo_qr" value={formulario.codigo_qr} onChange={cambiar}>
                <option value="">Seleccione…</option>
                {pendientes.map((p) => (
                  <option key={p.codigo_qr} value={p.codigo_qr}>{p.codigo_qr} · ensayo {formatearFecha(p.fecha_ensayo_programada)}</option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Fecha del ensayo" id="fecha_ensayo" error={errores.fecha_ensayo}>
              <input id="fecha_ensayo" name="fecha_ensayo" type="date" max={hoyIso()} value={formulario.fecha_ensayo} onChange={cambiar} />
            </Campo>
            <Campo etiqueta="Fuerza máxima (N)" id="fuerza_n" error={errores.fuerza_n}>
              <input id="fuerza_n" name="fuerza_n" type="number" min="1" value={formulario.fuerza_n} onChange={cambiar} />
            </Campo>
          </div>
          <button className="boton">Calcular y guardar</button>
        </form>
      </section>

      <section className="tarjeta">
        <h2>Resultados de ensayos</h2>
        <div className="filtros">
          <select aria-label="Filtrar por resultado" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos</option>
            <option value="Aprobado">Aprobados</option>
            <option value="Rechazado">Rechazados</option>
          </select>
        </div>
        <div className="tabla-contenedor">
          <table>
            <thead><tr><th>Código</th><th>% vidrio</th><th>Edad</th><th>Fecha</th><th>Fuerza (N)</th><th>f (MPa)</th><th>Resultado</th></tr></thead>
            <tbody>
              {ensayos.map((e) => (
                <tr key={e.id}>
                  <td><b>{e.codigo_qr}</b></td><td>{e.porcentaje_vidrio} %</td><td>{e.edad_ensayo_dias} d</td>
                  <td>{formatearFecha(e.fecha_ensayo)}</td><td>{formatearNumero(e.fuerza_n, 0)}</td>
                  <td>{formatearNumero(e.resistencia_mpa, 2)}</td><td><EtiquetaEstado estado={e.resultado} /></td>
                </tr>
              ))}
              {ensayos.length === 0 && <tr><td colSpan={7}>No hay ensayos registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
