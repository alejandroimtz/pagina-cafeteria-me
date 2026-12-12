import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Icon } from '../../components/ui/Icon'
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
    <Dialog
      title={`Contraseña temporal de ${result.user.fullName}`}
      icon="key"
      onClose={onClose}
      dismissable={false}
    >
      <p className="mt-3">
        Usuario: <strong className="wrap-anywhere">{result.user.username}</strong>
      </p>
      <p className="mt-3 bg-surface p-4 text-center font-mono text-lg font-semibold wrap-anywhere outline-2 -outline-offset-4 outline-line outline-dashed select-all">
        {result.temporaryPassword}
      </p>
      <p className="mt-3 text-sm">
        <strong>No volverá a mostrarse.</strong> Dásela en persona o por teléfono. Al entrar, tendrá que cambiarla
        por una suya.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={() => void copy()}>
          {/* key: al copiar, la palomita es un ícono nuevo y se dibuja con su trazo */}
          <Icon key={String(copied)} name={copied ? 'check' : 'copy'} className={copied ? 'palomita size-5' : 'size-5'} />
          {copied ? 'Copiada' : 'Copiar'}
        </Button>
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
