import { useCallback, useEffect, useState } from 'react'
import { SkipLink } from '../../components/layout/SkipLink'
import { Button } from '../../components/ui/Button'
import { LogoMark } from '../../components/ui/LogoMark'
import { Notice } from '../../components/ui/Notice'
import { ThemeToggle } from '../../components/ui/ThemeToggle'
import { SessionLostContext } from '../../context/session'
import { useRequest } from '../../hooks/useRequest'
import { ApiError, panelApi } from '../../lib/panelApi'
import { Accounts } from '../../sections/panel/Accounts'
import { LoginForm } from '../../sections/panel/LoginForm'
import { PasswordForm } from '../../sections/panel/PasswordForm'
import type { Me } from '../../types/panel'

/** En qué momento está el panel. Unión discriminada: no puede estar "cargando" y "dentro" a la vez. */
type PanelState =
  | { status: 'loading' }
  | { status: 'unavailable'; message: string }
  | { status: 'guest'; notice: string | null }
  | { status: 'inside'; me: Me }

/** Pregunta al servidor si ya hay una sesión abierta (la cookie no se puede leer desde aquí). */
async function currentState(): Promise<PanelState> {
  try {
    return { status: 'inside', me: await panelApi.me() }
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 401) return { status: 'guest', notice: null }
    return { status: 'unavailable', message: cause instanceof ApiError ? cause.message : 'Ocurrió un error inesperado.' }
  }
}

export function PanelPage() {
  const [state, setState] = useState<PanelState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    void currentState().then((next) => {
      if (active) setState(next)
    })
    return () => {
      active = false
    }
  }, [])

  const enter = (me: Me) => setState({ status: 'inside', me })
  // Solo cuenta si estaba dentro: equivocarse de contraseña al entrar también es un 401
  const sessionLost = useCallback(
    () =>
      setState((current) =>
        current.status === 'inside' ? { status: 'guest', notice: 'Tu sesión terminó. Entra de nuevo.' } : current,
      ),
    [],
  )

  return (
    <SessionLostContext value={sessionLost}>
      <SkipLink />
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-16 max-w-4xl items-center gap-3 px-5 md:px-8">
          <LogoMark className="h-5 w-auto text-heading" />
          <span className="font-display text-lg font-semibold text-heading">Panel</span>
          <a
            href="/"
            className="ml-auto inline-flex min-h-11 items-center text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            Ver sitio
          </a>
          <ThemeToggle />
          {state.status === 'inside' && (
            <LogoutButton onLogout={() => setState({ status: 'guest', notice: 'Saliste del panel.' })} />
          )}
        </div>
      </header>

      <main id="contenido" tabIndex={-1} className="mx-auto max-w-4xl px-5 py-10 outline-none md:px-8 md:py-14">
        {state.status === 'loading' && <p role="status">Abriendo el panel…</p>}
        {state.status === 'unavailable' && (
          <div className="space-y-4">
            <h1 className="text-3xl font-semibold">No pudimos abrir el panel</h1>
            <Notice kind="error">{state.message}</Notice>
            <Button onClick={() => void currentState().then(setState)}>Volver a intentar</Button>
          </div>
        )}
        {state.status === 'guest' && <LoginForm notice={state.notice} onLogin={enter} />}
        {state.status === 'inside' && <Inside me={state.me} onChanged={enter} />}
      </main>
    </SessionLostContext>
  )
}

function LogoutButton({ onLogout }: { onLogout: () => void }) {
  const { pending, error, run } = useRequest()

  function handleClick() {
    void run(async () => {
      await panelApi.logout()
      onLogout()
    })
  }

  return (
    <>
      {/* Si falla NO se finge que salió: la sesión seguiría abierta en el servidor */}
      {error && (
        <span role="alert" className="text-sm font-medium text-accent">
          No se pudo
        </span>
      )}
      <Button variant="small" disabled={pending} onClick={handleClick}>
        Salir
      </Button>
    </>
  )
}

function Inside({ me, onChanged }: { me: Me; onChanged: (me: Me) => void }) {
  if (me.mustChangePassword) {
    return (
      <section aria-labelledby="temporal-titulo">
        <h1 id="temporal-titulo" className="text-3xl font-semibold">
          Elige tu contraseña
        </h1>
        <p className="mt-2 max-w-xl">
          Hola, {me.fullName}. La que tienes es temporal y alguien más la conoce. Cámbiala para continuar.
        </p>
        <PasswordForm me={me} onChanged={onChanged} />
      </section>
    )
  }

  return (
    <div className="space-y-14">
      <div>
        <h1 className="text-4xl font-semibold wrap-anywhere">Hola, {me.fullName}</h1>
        <p className="mt-2 max-w-xl">Pronto podrás editar aquí la cartelera, el menú, los horarios y las fotos.</p>
      </div>
      {me.role === 'owner' && <Accounts me={me} />}
      <section aria-labelledby="mi-contrasena-titulo">
        <h2 id="mi-contrasena-titulo" className="text-3xl font-semibold">
          Mi contraseña
        </h2>
        <PasswordForm me={me} onChanged={onChanged} />
      </section>
    </div>
  )
}
