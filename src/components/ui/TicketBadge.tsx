import type { ReactNode } from 'react'

/**
 * Etiqueta pequeña con borde punteado, como un boleto ("Hoy", "Ejemplo").
 * Los colores los pone quien la usa (className), porque cambian según el fondo.
 */
export function TicketBadge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border border-dashed px-2 py-0.5 text-[0.7rem] font-medium tracking-wider uppercase ${className}`}
    >
      {children}
    </span>
  )
}
