import { useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Notice } from '../../components/ui/Notice'
import { TextField } from '../../components/ui/TextField'
import { useRequest } from '../../hooks/useRequest'
import { panelApi } from '../../lib/panelApi'
import type { Me } from '../../types/panel'

interface PasswordFormProps {
  me: Me
  onChanged: (me: Me) => void
}

/** Cambiar la contraseña propia. Las reglas las decide el servidor; aquí solo se muestran. */
export function PasswordForm({ me, onChanged }: PasswordFormProps) {
  const { pending, error, setError, run } = useRequest()
  const [done, setDone] = useState(false)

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
      setDone(true)
      onChanged(updated)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-md space-y-5">
      {/* Oculto: así el gestor de contraseñas sabe de QUÉ cuenta es la nueva */}
      <input type="text" name="username" value={me.username} autoComplete="username" readOnly hidden />
      <TextField
        label={me.mustChangePassword ? 'Contraseña temporal' : 'Contraseña actual'}
        name="current"
        type="password"
        autoComplete="current-password"
        maxLength={128}
        required
      />
      <TextField
        label="Contraseña nueva"
        name="new"
        type="password"
        autoComplete="new-password"
        hint="Al menos 12 caracteres. Una frase de varias palabras funciona muy bien."
        minLength={12}
        maxLength={128}
        required
      />
      <TextField
        label="Repite la nueva"
        name="repeat"
        type="password"
        autoComplete="new-password"
        maxLength={128}
        required
      />
      {error && <Notice kind="error">{error}</Notice>}
      {done && <Notice kind="info">Contraseña cambiada. Se cerró la sesión en tus otros dispositivos.</Notice>}
      <Button type="submit" disabled={pending}>
        {pending ? 'Guardando…' : 'Cambiar contraseña'}
      </Button>
    </form>
  )
}
