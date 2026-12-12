import { useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Notice } from '../../components/ui/Notice'
import { TextField } from '../../components/ui/TextField'
import { useRequest } from '../../hooks/useRequest'
import { panelApi } from '../../lib/panelApi'
import type { Me } from '../../types/panel'

const MIN_LENGTH = 12

interface PasswordFormProps {
  me: Me
  onChanged: (me: Me) => void
}

/** Cambiar la contraseña propia. Las reglas las decide el servidor; aquí solo se muestran. */
export function PasswordForm({ me, onChanged }: PasswordFormProps) {
  const { pending, error, setError, run } = useRequest()
  const [done, setDone] = useState(false)
  // Solo guardamos SI cumple cada punto, no la contraseña: esa se queda en el campo
  const [progress, setProgress] = useState({ long: false, match: false })

  function checkProgress(form: HTMLFormElement) {
    const data = new FormData(form)
    const next = String(data.get('new'))
    setProgress({ long: next.length >= MIN_LENGTH, match: next !== '' && next === String(data.get('repeat')) })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const next = String(data.get('new'))
    setDone(false)
    if (next !== String(data.get('repeat'))) {
      setError('Las contraseñas nuevas no coinciden.')
      return
    }
    void run(async () => {
      const updated = await panelApi.changePassword(String(data.get('current')), next)
      form.reset()
      checkProgress(form)
      setDone(true)
      onChanged(updated)
    })
  }

  return (
    <form onSubmit={handleSubmit} onInput={(event) => checkProgress(event.currentTarget)} className="mt-8 max-w-md space-y-5">
      {/* Oculto: así el gestor de contraseñas sabe de QUÉ cuenta es la nueva */}
      <input type="text" name="username" value={me.username} autoComplete="username" readOnly hidden />
      <TextField
        label={me.mustChangePassword ? 'Contraseña temporal' : 'Contraseña actual'}
        name="current"
        icon="key"
        type="password"
        autoComplete="current-password"
        maxLength={128}
        required
      />
      <TextField
        label="Contraseña nueva"
        name="new"
        icon="lock"
        type="password"
        autoComplete="new-password"
        hint="Una frase de varias palabras funciona muy bien."
        minLength={MIN_LENGTH}
        maxLength={128}
        required
      />
      <TextField
        label="Repite la nueva"
        name="repeat"
        icon="lock"
        type="password"
        autoComplete="new-password"
        maxLength={128}
        required
      />
      <ul className="space-y-2 text-sm">
        <Requirement met={progress.long}>Al menos {MIN_LENGTH} caracteres</Requirement>
        <Requirement met={progress.match}>Las dos son iguales</Requirement>
      </ul>
      {error && <Notice kind="error">{error}</Notice>}
      {done && <Notice kind="info">Contraseña cambiada. Se cerró la sesión en tus otros dispositivos.</Notice>}
      <Button type="submit" disabled={pending}>
        {pending ? 'Guardando…' : 'Cambiar contraseña'}
      </Button>
    </form>
  )
}

/** Un requisito que se palomea solo mientras la persona escribe. */
function Requirement({ met, children }: { met: boolean; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <span
        className={`grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors ${met ? 'border-strong bg-strong text-on-strong' : 'border-heading/70'}`}
      >
        {met && <Icon name="check" className="palomita size-3" />}
      </span>
      <span>
        {children}
        <span className="sr-only">{met ? ' (listo)' : ' (falta)'}</span>
      </span>
    </li>
  )
}
