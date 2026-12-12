import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Notice } from '../../components/ui/Notice'
import { TextField } from '../../components/ui/TextField'
import { useRequest } from '../../hooks/useRequest'
import { panelApi } from '../../lib/panelApi'
import type { Me } from '../../types/panel'

interface LoginFormProps {
  /** Por qué se pide entrar otra vez ("Tu sesión terminó") */
  notice: string | null
  onLogin: (me: Me) => void
}

export function LoginForm({ notice, onLogin }: LoginFormProps) {
  const { pending, error, run } = useRequest()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // que no recargue la página: lo enviamos nosotros
    const form = event.currentTarget
    const data = new FormData(form)
    void run(async () => {
      try {
        onLogin(await panelApi.login(String(data.get('username')), String(data.get('password'))))
      } catch (cause) {
        // Se borra la contraseña (no el usuario) y el foco queda listo para reintentar
        const password = form.elements.namedItem('password') as HTMLInputElement
        password.value = ''
        password.focus()
        throw cause
      }
    })
  }

  return (
    <section aria-labelledby="entrar-titulo">
      <h1 id="entrar-titulo" className="text-4xl font-semibold md:text-5xl">
        Entrar al panel
      </h1>
      <p className="mt-3 text-lg">Para el equipo de Mientras Espero.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {notice && !error && <Notice kind="info">{notice}</Notice>}
        {/* autoComplete: le dice al gestor de contraseñas qué va en cada campo */}
        <TextField
          label="Usuario"
          name="username"
          icon="user"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={100}
          required
        />
        <TextField
          label="Contraseña"
          name="password"
          icon="lock"
          type="password"
          autoComplete="current-password"
          maxLength={128}
          required
        />
        {error && <Notice kind="error">{error}</Notice>}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
      <p className="mt-6 flex gap-3 text-sm">
        <Icon name="key" className="size-5 text-accent" />
        ¿Olvidaste tu contraseña? Pide al dueño que te dé una temporal.
      </p>
    </section>
  )
}
