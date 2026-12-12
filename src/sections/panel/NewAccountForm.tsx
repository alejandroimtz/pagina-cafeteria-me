import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Notice } from '../../components/ui/Notice'
import { TextField } from '../../components/ui/TextField'
import { useRequest } from '../../hooks/useRequest'
import { panelApi } from '../../lib/panelApi'
import { ROLE_LABEL, type NewPassword, type Role } from '../../types/panel'

const ROLES: { value: Role; detail: string }[] = [
  { value: 'employee', detail: 'edita el contenido' },
  { value: 'owner', detail: 'además administra cuentas' },
]

/** Crear una cuenta. No pide contraseña: la genera el servidor. */
export function NewAccountForm({ onCreated }: { onCreated: (result: NewPassword) => void }) {
  const { pending, error, run } = useRequest()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    void run(async () => {
      const result = await panelApi.createAccount({
        fullName: String(data.get('fullName')),
        username: String(data.get('username')),
        role: data.get('role') === 'owner' ? 'owner' : 'employee',
      })
      form.reset()
      onCreated(result)
    })
  }

  return (
    <form onSubmit={handleSubmit} aria-labelledby="nueva-cuenta-titulo" className="mt-10 max-w-md space-y-5">
      <h3 id="nueva-cuenta-titulo" className="text-2xl font-semibold">
        Nueva cuenta
      </h3>
      {/* autoComplete="off": son datos de OTRA persona, no de quien escribe */}
      <TextField label="Nombre" name="fullName" autoComplete="off" maxLength={80} required />
      <TextField
        label="Usuario"
        name="username"
        hint="Con esto entrará. Letras sin acento, números, punto o guion: ana.lopez"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={40}
        required
      />
      <fieldset>
        <legend className="text-sm font-semibold text-heading">Rol</legend>
        {ROLES.map(({ value, detail }) => (
          <label key={value} className="flex min-h-11 items-center gap-3">
            <input
              type="radio"
              name="role"
              value={value}
              defaultChecked={value === 'employee'}
              className="size-5 accent-action"
            />
            <span>
              {ROLE_LABEL[value]}: {detail}
            </span>
          </label>
        ))}
      </fieldset>
      {error && <Notice kind="error">{error}</Notice>}
      <Button type="submit" disabled={pending}>
        {pending ? 'Creando…' : 'Crear cuenta'}
      </Button>
    </form>
  )
}
