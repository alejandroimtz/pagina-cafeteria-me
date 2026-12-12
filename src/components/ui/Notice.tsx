import type { ReactNode } from 'react'

/** Aviso de un formulario. kind="error" se anuncia de inmediato en el lector de pantalla. */
export function Notice({ kind, children }: { kind: 'error' | 'info'; children: ReactNode }) {
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`border-l-4 bg-surface px-4 py-3 text-sm ${kind === 'error' ? 'border-accent font-medium text-accent' : 'border-heading'}`}
    >
      {children}
    </p>
  )
}
