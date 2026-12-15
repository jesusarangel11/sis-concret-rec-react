/** Tarjeta con un número destacado para el panel principal. */
export default function Indicador({ valor, texto, variante = '' }) {
  return (
    <article className={`tarjeta indicador ${variante ? `indicador--${variante}` : ''}`}>
      <div className="indicador__valor">{valor}</div>
      <div className="indicador__texto">{texto}</div>
    </article>
  )
}
