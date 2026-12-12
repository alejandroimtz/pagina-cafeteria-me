import { useCallback, useEffect, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Notice } from '../../components/ui/Notice'
import { useRequest } from '../../hooks/useRequest'
import { panelApi } from '../../lib/panelApi'
import { ROLE_LABEL, type Account, type Me, type NewPassword } from '../../types/panel'
import { NewAccountForm } from './NewAccountForm'
import { NewPasswordDialog } from './NewPasswordDialog'

type Action = 'deactivate' | 'activate' | 'make-owner' | 'make-employee' | 'reset'

/** Texto de confirmación de cada acción: dice qué va a pasar, no solo "¿Estás seguro?". */
const ACTIONS: Record<Action, { button: string; title: (name: string) => string; detail: string }> = {
  deactivate: {
    button: 'Desactivar',
    title: (name) => `¿Desactivar a ${name}?`,
    detail: 'Saldrá del panel de inmediato y no podrá volver a entrar. Puedes activar su cuenta cuando quieras.',
  },
  activate: {
    button: 'Activar',
    title: (name) => `¿Activar a ${name}?`,
    detail: 'Podrá entrar al panel con la contraseña que tenía.',
  },
  'make-owner': {
    button: 'Hacer dueño',
    title: (name) => `¿Hacer dueño a ${name}?`,
    detail: 'Podrá administrar todas las cuentas, incluida la tuya.',
  },
  'make-employee': {
    button: 'Hacer empleado',
    title: (name) => `¿Hacer empleado a ${name}?`,
    detail: 'Ya no podrá administrar cuentas.',
  },
  reset: {
    button: 'Dar contraseña temporal',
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
  const [newPassword, setNewPassword] = useState<NewPassword | null>(null)
  const { error: loadError, run: runLoad } = useRequest()
  const change = useRequest()

  const load = useCallback(() => void runLoad(async () => setAccounts(await panelApi.accounts())), [runLoad])
  useEffect(load, [load])

  /** Actualiza una cuenta EN SU LUGAR: si la fila saltara de posición, se perdería de vista (y el foco). */
  function replace(account: Account) {
    setAccounts((current) => current && current.map((item) => (item.username === account.username ? account : item)))
  }

  function add(account: Account) {
    setAccounts((current) => [...(current ?? []), account].sort(byStatusAndName))
  }

  function ask(action: Action, account: Account) {
    change.setError(null)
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
      <h2 id="cuentas-titulo" className="text-3xl font-semibold">
        Cuentas
      </h2>
      <p className="mt-2 max-w-xl">Quién puede entrar al panel. Cada persona debe tener la suya.</p>

      {loadError && (
        <div className="mt-6 space-y-3">
          <Notice kind="error">{loadError}</Notice>
          <Button variant="small" onClick={load}>
            Volver a intentar
          </Button>
        </div>
      )}
      {!accounts && !loadError && (
        <p role="status" className="mt-6">
          Cargando cuentas…
        </p>
      )}

      {accounts && (
        <>
          <ul className="mt-6 space-y-4">
            {accounts.map((account) => (
              <AccountRow
                key={account.username}
                account={account}
                isMe={account.username === me.username}
                onAction={(action) => ask(action, account)}
              />
            ))}
          </ul>
          <NewAccountForm
            onCreated={(result) => {
              add(result.user)
              setNewPassword(result)
            }}
          />
        </>
      )}

      {confirming && (
        <Dialog
          title={ACTIONS[confirming.action].title(confirming.account.fullName)}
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

interface AccountRowProps {
  account: Account
  isMe: boolean
  onAction: (action: Action) => void
}

function AccountRow({ account, isMe, onAction }: AccountRowProps) {
  const actions: Action[] = [
    'reset',
    account.role === 'owner' ? 'make-employee' : 'make-owner',
    account.isActive ? 'deactivate' : 'activate',
  ]

  return (
    <li className="bg-surface-raised p-5 ring-1 ring-line">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-xl font-semibold wrap-anywhere">{account.fullName}</h3>
        <span className="text-sm wrap-anywhere">{account.username}</span>
      </div>
      <p className="mt-1 text-sm">
        {ROLE_LABEL[account.role]} · {account.isActive ? 'Activa' : <strong>Desactivada</strong>}
        {account.mustChangePassword && ' · Con contraseña temporal'}
        {isMe && ' · Eres tú'}
      </p>
      {!isMe && (
        // role="group" con nombre: el lector de pantalla dice de quién son estos botones
        <div role="group" aria-label={`Acciones para ${account.fullName}`} className="mt-4 flex flex-wrap gap-2">
          {/* key por posición: "Desactivar" pasa a ser "Activar" en el MISMO botón y no se pierde el foco */}
          {actions.map((action, index) => (
            <Button key={index} variant="small" onClick={() => onAction(action)}>
              {ACTIONS[action].button}
            </Button>
          ))}
        </div>
      )}
    </li>
  )
}
