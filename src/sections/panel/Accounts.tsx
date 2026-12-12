import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Icon, type IconName } from '../../components/ui/Icon'
import { Notice } from '../../components/ui/Notice'
import { SteamingCup } from '../../components/ui/SteamingCup'
import { useRequest } from '../../hooks/useRequest'
import { panelApi } from '../../lib/panelApi'
import { ROLE_LABEL, type Account, type Me, type NewPassword } from '../../types/panel'
import { NewAccountForm } from './NewAccountForm'
import { NewPasswordDialog } from './NewPasswordDialog'
import { Portrait } from './Portrait'

type Action = 'deactivate' | 'activate' | 'make-owner' | 'make-employee' | 'reset'

/** Texto de confirmación de cada acción: dice qué va a pasar, no solo "¿Estás seguro?". */
const ACTIONS: Record<Action, { button: string; icon: IconName; title: (name: string) => string; detail: string }> = {
  deactivate: {
    button: 'Desactivar',
    icon: 'power',
    title: (name) => `¿Desactivar a ${name}?`,
    detail: 'Saldrá del panel de inmediato y no podrá volver a entrar. Puedes activar su cuenta cuando quieras.',
  },
  activate: {
    button: 'Activar',
    icon: 'power',
    title: (name) => `¿Activar a ${name}?`,
    detail: 'Podrá entrar al panel con la contraseña que tenía.',
  },
  'make-owner': {
    button: 'Hacer dueño',
    icon: 'crown',
    title: (name) => `¿Hacer dueño a ${name}?`,
    detail: 'Podrá administrar todas las cuentas, incluida la tuya.',
  },
  'make-employee': {
    button: 'Hacer empleado',
    icon: 'cup',
    title: (name) => `¿Hacer empleado a ${name}?`,
    detail: 'Ya no podrá administrar cuentas.',
  },
  reset: {
    button: 'Dar contraseña temporal',
    icon: 'key',
    title: (name) => `¿Cambiar la contraseña de ${name}?`,
    detail: 'La que tiene dejará de funcionar y se cerrarán sus sesiones. Verás una temporal para dársela.',
  },
}

const CHANGES = {
  deactivate: { isActive: false },
  activate: { isActive: true },
  'make-owner': { role: 'owner' },
  'make-employee': { role: 'employee' },
} as const

const byStatusAndName = (a: Account, b: Account) =>
  Number(b.isActive) - Number(a.isActive) || a.fullName.localeCompare(b.fullName, 'es')

/** Administrar las cuentas (solo dueños). No mostrarla a empleados es comodidad: quien protege es la API. */
export function Accounts({ me }: { me: Me }) {
  const [accounts, setAccounts] = useState<Account[] | null>(null)
  const [confirming, setConfirming] = useState<{ action: Action; account: Account } | null>(null)
  const [creating, setCreating] = useState(false)
  const [changed, setChanged] = useState<string | null>(null) // usuario de la última cuenta que cambió
  const [newPassword, setNewPassword] = useState<NewPassword | null>(null)
  const { error: loadError, run: runLoad } = useRequest()
  const change = useRequest()

  const load = useCallback(() => void runLoad(async () => setAccounts(await panelApi.accounts())), [runLoad])
  useEffect(load, [load])

  /** Actualiza una cuenta EN SU LUGAR: si la fila saltara de posición, se perdería de vista (y el foco). */
  function replace(account: Account) {
    setAccounts((current) => current && current.map((item) => (item.username === account.username ? account : item)))
    setChanged(account.username)
  }

  function add(account: Account) {
    setAccounts((current) => [...(current ?? []), account].sort(byStatusAndName))
    setChanged(account.username)
  }

  function ask(action: Action, account: Account) {
    change.setError(null)
    setChanged(null) // así el destello se repite aunque sea la misma cuenta
    setConfirming({ action, account })
  }

  function confirm() {
    if (!confirming) return
    const { action, account } = confirming
    void change.run(async () => {
      if (action === 'reset') {
        const result = await panelApi.resetPassword(account.username)
        replace(result.user)
        setNewPassword(result)
      } else {
        replace(await panelApi.updateAccount(account.username, CHANGES[action]))
      }
      setConfirming(null)
    })
  }

  return (
    <section aria-labelledby="cuentas-titulo">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h1 id="cuentas-titulo" className="text-4xl font-semibold md:text-5xl">
            Cuentas
          </h1>
          <p className="mt-3 max-w-xl text-lg">Quién puede entrar al panel. Cada persona debe tener la suya.</p>
        </div>
        {accounts && (
          <Button onClick={() => setCreating(true)}>
            <Icon name="user-plus" />
            Nueva cuenta
          </Button>
        )}
      </div>

      {loadError && (
        <div className="mt-6 space-y-3">
          <Notice kind="error">{loadError}</Notice>
          <Button variant="small" onClick={load}>
            Volver a intentar
          </Button>
        </div>
      )}
      {!accounts && !loadError && (
        <p role="status" className="aparece-tarde mt-12 text-center">
          <SteamingCup className="mx-auto mb-3 size-14 text-accent" />
          Cargando cuentas…
        </p>
      )}

      {accounts && (
        <ul className="mt-10 grid gap-5 xl:grid-cols-2">
          {accounts.map((account) => (
            <AccountCard
              key={account.username}
              account={account}
              isMe={account.username === me.username}
              justChanged={account.username === changed}
              onAction={(action) => ask(action, account)}
            />
          ))}
        </ul>
      )}

      {creating && (
        <Dialog title="Nueva cuenta" icon="user-plus" onClose={() => setCreating(false)}>
          <NewAccountForm
            onCancel={() => setCreating(false)}
            onCreated={(result) => {
              add(result.user)
              setCreating(false)
              setNewPassword(result)
            }}
          />
        </Dialog>
      )}

      {confirming && (
        <Dialog
          title={ACTIONS[confirming.action].title(confirming.account.fullName)}
          icon={ACTIONS[confirming.action].icon}
          onClose={() => setConfirming(null)}
          dismissable={!change.pending}
        >
          <p className="mt-3">{ACTIONS[confirming.action].detail}</p>
          <div className="mt-5 space-y-4">
            {change.error && <Notice kind="error">{change.error}</Notice>}
            <div className="flex flex-wrap gap-3">
              <Button onClick={confirm} disabled={change.pending}>
                {change.pending ? 'Guardando…' : ACTIONS[confirming.action].button}
              </Button>
              <Button variant="secondary" onClick={() => setConfirming(null)} disabled={change.pending}>
                Cancelar
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {newPassword && <NewPasswordDialog result={newPassword} onClose={() => setNewPassword(null)} />}
    </section>
  )
}

interface AccountCardProps {
  account: Account
  isMe: boolean
  justChanged: boolean
  onAction: (action: Action) => void
}

function AccountCard({ account, isMe, justChanged, onAction }: AccountCardProps) {
  const actions: Action[] = [
    'reset',
    account.role === 'owner' ? 'make-employee' : 'make-owner',
    account.isActive ? 'deactivate' : 'activate',
  ]

  return (
    <li
      className={`flex flex-col gap-5 bg-surface-raised p-5 shadow-frame ring-1 ring-line md:p-6 ${justChanged ? 'cambio-hecho' : ''}`}
    >
      <div className="flex items-start gap-5">
        <Portrait name={account.fullName} size="lg" off={!account.isActive} />
        <div className="min-w-0">
          <h2 className="text-xl leading-tight font-semibold wrap-anywhere">
            {account.fullName}
            {isMe && <span className="font-sans text-base font-normal"> (tú)</span>}
          </h2>
          <p className="text-sm wrap-anywhere">{account.username}</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
            <Fact icon={account.role === 'owner' ? 'crown' : 'cup'}>{ROLE_LABEL[account.role]}</Fact>
            {!account.isActive && <Fact icon="power">Desactivada</Fact>}
            {account.mustChangePassword && <Fact icon="key">Con contraseña temporal</Fact>}
          </ul>
        </div>
      </div>
      {!isMe && (
        // role="group" con nombre: el lector de pantalla dice de quién son estos botones
        <div
          role="group"
          aria-label={`Acciones para ${account.fullName}`}
          className="mt-auto grid justify-items-start border-t border-line pt-3 sm:grid-cols-[auto_1fr] sm:gap-x-4 md:flex md:flex-wrap xl:grid"
        >
          {/* key por posición: "Desactivar" pasa a ser "Activar" en el MISMO botón y no se pierde el foco */}
          {actions.map((action, index) => (
            <Button key={index} variant="quiet" className="-ml-3" onClick={() => onAction(action)}>
              <Icon name={ACTIONS[action].icon} className="size-4.5 text-accent" />
              {ACTIONS[action].button}
            </Button>
          ))}
        </div>
      )}
    </li>
  )
}

function Fact({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.5 font-medium text-heading">
      <Icon name={icon} className="size-4.5" />
      {children}
    </li>
  )
}
