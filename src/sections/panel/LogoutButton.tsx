import { Icon } from '../../components/ui/Icon'
import { useRequest } from '../../hooks/useRequest'
import { panelApi } from '../../lib/panelApi'

export function LogoutButton({ onLogout, onInverse = false }: { onLogout: () => void; onInverse?: boolean }) {
  const { pending, error, run } = useRequest()

  function handleClick() {
    void run(async () => {
      await panelApi.logout()
      onLogout()
    })
  }

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={handleClick}
        className={`group inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium transition active:scale-95 disabled:cursor-wait disabled:opacity-60 ${
          onInverse ? 'text-on-inverse hover:bg-inverse-deep' : 'text-heading hover:bg-muted'
        }`}
      >
        <Icon name="exit" className="size-5 transition-transform group-hover:translate-x-0.5" />
        Salir
      </button>
      {/* Si falla NO se finge que salió: la sesión seguiría abierta en el servidor */}
      {error && (
        <span role="alert" className={`text-sm font-medium ${onInverse ? 'text-on-inverse' : 'text-accent'}`}>
          No se pudo salir. Intenta de nuevo.
        </span>
      )}
    </>
  )
}
