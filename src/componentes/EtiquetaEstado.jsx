/** Etiqueta de color para los estados (Pendiente, Ensayada, Aprobado, Rechazado). */
export default function EtiquetaEstado({ estado }) {
  return <span className={`estado estado--${estado}`}>{estado}</span>
}
