import type { ReactNode } from 'react'
import { Icon } from './Icon'

/** Aviso de un formulario. kind="error" se anuncia de inmediato en el lector de pantalla. */
export function Notice({ kind, children }: { kind: 'error' | 'info'; children: ReactNode }) {
  const isError = kind === 'error'
  return (
    <p
      role={isError ? 'alert' : 'status'}
      className={`flex gap-3 rounded-md bg-surface px-4 py-3 text-sm ring-1 ${
        isError ? 'error-aviso font-medium text-accent ring-accent' : 'aparece ring-line'
      }`}
    >
      <Icon name={isError ? 'alert' : 'info'} className="size-5" />
      <span>{children}</span>
    </p>
  )
}
