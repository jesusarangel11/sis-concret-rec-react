import { useEffect, useState } from 'react'
import Indicador from '../componentes/Indicador'
import GraficoResistencia from '../componentes/GraficoResistencia'
import Alerta from '../componentes/Alerta'
import { api } from '../servicios/api'
import { formatearFecha } from '../utilidades/formato'

/** HU-07: panel con indicadores, gráfico de resistencia y próximos ensayos. */
export default function Panel() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    // Se consultan los tres servicios en paralelo al cargar la página
    Promise.all([api.listarProbetas(), api.listarEnsayos(), api.resumen()])
      .then(([p, e, r]) => setDatos({ probetas: p.probetas, ensayos: e.ensayos, resumen: r.resumen, fc: r.fc_diseno_mpa }))
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <Alerta tipo="error">{error}</Alerta>
  if (!datos) return <p>Cargando información…</p>

  const pendientes = datos.probetas.filter((p) => p.estado === 'Pendiente')
  const contar = (resultado) => datos.ensayos.filter((e) => e.resultado === resultado).length
  const proximos = [...pendientes]
    .sort((a, b) => a.fecha_ensayo_programada.localeCompare(b.fecha_ensayo_programada))
    .slice(0, 5)

  return (
    <>
      <section className="indicadores" aria-label="Indicadores">
        <Indicador valor={datos.probetas.length} texto="Probetas registradas" />
        <Indicador valor={pendientes.length} texto="Ensayos pendientes" variante="alerta" />
        <Indicador valor={contar('Aprobado')} texto="Ensayos aprobados" />
        <Indicador valor={contar('Rechazado')} texto="Ensayos rechazados" variante="peligro" />
      </section>
      <div className="dos-columnas">
        <section className="tarjeta">
          <h2>Resistencia promedio a 28 días (MPa)</h2>
          <p className="ayuda">Línea roja punteada: resistencia de diseño f'c = {datos.fc} MPa. Barra roja: promedio por debajo de f'c.</p>
          <GraficoResistencia resumen={datos.resumen} fcDiseno={datos.fc} />
        </section>
        <aside className="tarjeta">
          <h2>Próximos ensayos</h2>
          {proximos.length === 0 ? <p>No hay ensayos pendientes.</p> : (
            <ul className="lista-simple">
              {proximos.map((p) => (
                <li key={p.codigo_qr}><b>{p.codigo_qr}</b> · {formatearFecha(p.fecha_ensayo_programada)}</li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </>
  )
}
