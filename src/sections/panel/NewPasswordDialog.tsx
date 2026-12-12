import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import type { NewPassword } from '../../types/panel'

/** Enseña la contraseña temporal. Escape no la cierra: perderla obligaría a generar otra. */
export function NewPasswordDialog({ result, onClose }: { result: NewPassword; onClose: () => void }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.temporaryPassword)
      setCopied(true)
    } catch {
      setCopied(false) // sin permiso para copiar: se puede seleccionar a mano
    }
  }

  return (
    <Dialog title={`Contraseña temporal de ${result.user.fullName}`} onClose={onClose} dismissable={false}>
      <p className="mt-3">
        Usuario: <strong className="wrap-anywhere">{result.user.username}</strong>
      </p>
      <p className="mt-3 bg-surface p-4 text-center font-mono text-lg font-semibold wrap-anywhere ring-1 ring-line select-all">
        {result.temporaryPassword}
      </p>
      <p className="mt-3 text-sm">
        <strong>No volverá a mostrarse.</strong> Dásela en persona o por teléfono. Al entrar, tendrá que cambiarla
        por una suya.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={() => void copy()}>{copied ? 'Copiada' : 'Copiar'}</Button>
        <Button variant="secondary" onClick={onClose}>
          Ya la guardé
        </Button>
      </div>
      <p role="status" className="sr-only">
        {copied && 'Contraseña copiada'}
      </p>
    </Dialog>
  )
}
