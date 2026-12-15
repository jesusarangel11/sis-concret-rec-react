import { formatearNumero } from '../utilidades/formato'

const PORCENTAJES = [0, 5, 10, 15]

/**
 * Gráfico de barras (CSS) con la resistencia promedio a 28 días por % de vidrio
 * y una línea de referencia en f'c de diseño.
 */
export default function GraficoResistencia({ resumen, fcDiseno }) {
  const maximo = Math.max(fcDiseno * 1.3, ...resumen.map((r) => r.resistencia_promedio_mpa))
  const datos28 = PORCENTAJES.map((p) =>
    resumen.find((r) => r.porcentaje_vidrio === p && r.edad_ensayo_dias === 28))

  return (
    <div>
      <div className="grafico" role="img" aria-label="Resistencia promedio a 28 días por porcentaje de vidrio">
        <div className="grafico__meta" style={{ bottom: `${(fcDiseno / maximo) * 100}%` }} title={`f'c ${fcDiseno} MPa`} />
        {datos28.map((dato, i) => (
          <div key={PORCENTAJES[i]} className="grafico__columna">
            {dato ? (
              <div
                className={`grafico__barra ${dato.resistencia_promedio_mpa < fcDiseno ? 'grafico__barra--baja' : ''}`}
                style={{ height: `${(dato.resistencia_promedio_mpa / maximo) * 100}%` }}
                title={`${dato.resistencia_promedio_mpa} MPa`}
              >
                <span>{formatearNumero(dato.resistencia_promedio_mpa)}</span>
              </div>
            ) : (
              <div className="grafico__vacio">sin datos</div>
            )}
          </div>
        ))}
      </div>
      <div className="grafico__etiquetas">
        {PORCENTAJES.map((p) => <span key={p}>{p} % vidrio</span>)}
      </div>
    </div>
  )
}
