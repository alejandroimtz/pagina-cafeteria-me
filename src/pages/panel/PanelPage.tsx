import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { SkipLink } from '../../components/layout/SkipLink'
import { Button } from '../../components/ui/Button'
import { Notice } from '../../components/ui/Notice'
import { SteamingCup } from '../../components/ui/SteamingCup'
import { SessionLostContext } from '../../context/session'
import { usePanelView } from '../../hooks/usePanelView'
import { ApiError, panelApi } from '../../lib/panelApi'
import { Accounts } from '../../sections/panel/Accounts'
import { EntryLayout } from '../../sections/panel/EntryLayout'
import { Home } from '../../sections/panel/Home'
import { LoginForm } from '../../sections/panel/LoginForm'
import { LogoutButton } from '../../sections/panel/LogoutButton'
import { PanelShell } from '../../sections/panel/PanelShell'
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

  // Solo cuenta si estaba dentro: equivocarse de contraseña al entrar también es un 401
  const sessionLost = useCallback(
    () =>
      setState((current) =>
        current.status === 'inside' ? { status: 'guest', notice: 'Tu sesión terminó. Entra de nuevo.' } : current,
      ),
    [],
  )

  /** Pasa de la entrada (login o contraseña temporal) a la pantalla que sigue. */
  function enter(me: Me) {
    // flushSync: la pantalla nueva ya existe en la línea siguiente, y el foco puede ir a ella.
    // Sin esto, quien usa teclado o lector de pantalla se quedaría en un formulario que ya no está.
    flushSync(() => setState({ status: 'inside', me }))
    document.getElementById('contenido')?.focus({ preventScroll: true })
    scrollTo({ top: 0, behavior: 'instant' })
  }

  const leave = () => setState({ status: 'guest', notice: 'Saliste del panel.' })

  return (
    <SessionLostContext value={sessionLost}>
      <SkipLink />
      {state.status === 'loading' && (
        <main id="contenido" className="grid min-h-dvh place-items-center">
          <p role="status" className="aparece-tarde text-center">
            <SteamingCup className="mx-auto mb-4 size-20 text-accent" />
            Abriendo el panel…
          </p>
        </main>
      )}
      {state.status === 'unavailable' && (
        <EntryLayout>
          <h1 className="text-4xl font-semibold">No pudimos abrir el panel</h1>
          <div className="mt-6 space-y-6">
            <Notice kind="error">{state.message}</Notice>
            <Button onClick={() => void currentState().then(setState)}>Volver a intentar</Button>
          </div>
        </EntryLayout>
      )}
      {state.status === 'guest' && (
        <EntryLayout>
          <LoginForm notice={state.notice} onLogin={enter} />
        </EntryLayout>
      )}
      {state.status === 'inside' &&
        (state.me.mustChangePassword ? (
          <EntryLayout action={<LogoutButton onLogout={leave} />}>
            <h1 className="text-4xl font-semibold md:text-5xl">Elige tu contraseña</h1>
            <p className="mt-3 text-lg">
              Hola, {state.me.fullName}. La que tienes es temporal y alguien más la conoce. Cámbiala para continuar.
            </p>
            <PasswordForm me={state.me} onChanged={enter} />
          </EntryLayout>
        ) : (
          <Inside me={state.me} onChanged={(me) => setState({ status: 'inside', me })} onLogout={leave} />
        ))}
    </SessionLostContext>
  )
}

interface InsideProps {
  me: Me
  onChanged: (me: Me) => void
  onLogout: () => void
}

function Inside({ me, onChanged, onLogout }: InsideProps) {
  const { views, current } = usePanelView(me.role)

  return (
    <PanelShell me={me} views={views} current={current} onLogout={onLogout}>
      {current.id === 'inicio' && <Home me={me} />}
      {current.id === 'cuentas' && <Accounts me={me} />}
      {current.id === 'contrasena' && (
        <>
          <h1 className="text-4xl font-semibold md:text-5xl">Mi contraseña</h1>
          <p className="mt-3 max-w-xl text-lg">Al cambiarla se cierra tu sesión en los demás dispositivos.</p>
          <PasswordForm me={me} onChanged={onChanged} />
        </>
      )}
    </PanelShell>
  )
}
