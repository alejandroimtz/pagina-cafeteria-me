import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Icon, type IconName } from '../../components/ui/Icon'
import { Notice } from '../../components/ui/Notice'
import { TextField } from '../../components/ui/TextField'
import { useRequest } from '../../hooks/useRequest'
import { panelApi } from '../../lib/panelApi'
import { ROLE_LABEL, type NewPassword, type Role } from '../../types/panel'

const ROLES: { value: Role; icon: IconName; detail: string }[] = [
  { value: 'employee', icon: 'cup', detail: 'Edita el contenido del sitio' },
  { value: 'owner', icon: 'crown', detail: 'Además, administra cuentas' },
]

interface NewAccountFormProps {
  onCreated: (result: NewPassword) => void
  onCancel: () => void
}

/** Crear una cuenta. No pide contraseña: la genera el servidor. */
export function NewAccountForm({ onCreated, onCancel }: NewAccountFormProps) {
  const { pending, error, run } = useRequest()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void run(async () =>
      onCreated(
        await panelApi.createAccount({
          fullName: String(data.get('fullName')),
          username: String(data.get('username')),
          role: data.get('role') === 'owner' ? 'owner' : 'employee',
        }),
      ),
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-5">
      {/* autoComplete="off": son datos de OTRA persona, no de quien escribe */}
      <TextField label="Nombre" name="fullName" icon="user" autoComplete="off" maxLength={80} required />
      <TextField
        label="Usuario"
        name="username"
        icon="at"
        hint="Con esto entrará. Letras sin acento, números, punto o guion: ana.lopez"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={40}
        required
      />
      <fieldset>
        <legend className="text-sm font-semibold text-heading">Rol</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {ROLES.map(({ value, icon, detail }) => (
            // El radio sigue ahí (teclado y lector de pantalla); has-checked pinta toda la tarjeta
            <label
              key={value}
              className="relative cursor-pointer rounded-md border-2 border-line bg-surface p-4 transition-colors hover:border-heading/70 has-checked:border-accent has-checked:bg-muted"
            >
              <input
                type="radio"
                name="role"
                value={value}
                defaultChecked={value === 'employee'}
                className="absolute top-4 right-4 size-5 accent-action"
              />
              <Icon name={icon} className="size-6 text-heading" />
              <span className="mt-2 block font-semibold text-heading">{ROLE_LABEL[value]}</span>
              <span className="block text-sm text-ink">{detail}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {error && <Notice kind="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? 'Creando…' : 'Crear cuenta'}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
