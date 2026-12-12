import type { ReactNode } from 'react'
import { Icon } from '../../components/ui/Icon'
import { LogoMark } from '../../components/ui/LogoMark'
import { ThemeToggle } from '../../components/ui/ThemeToggle'
import type { PanelView } from '../../hooks/usePanelView'
import { ROLE_LABEL, type Me } from '../../types/panel'
import { LogoutButton } from './LogoutButton'
import { Portrait } from './Portrait'

interface PanelShellProps {
  me: Me
  views: readonly PanelView[]
  current: PanelView
  onLogout: () => void
  children: ReactNode
}

/** El marco del panel: barra borgoña (arriba en celular, a la izquierda en escritorio) y el contenido. */
export function PanelShell({ me, views, current, onLogout, children }: PanelShellProps) {
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[17rem_1fr]">
      {/* El anillo de foco normal es vino: sobre borgoña no se vería, así que aquí es crema */}
      <header className="flex flex-wrap items-center gap-x-1 bg-inverse px-4 py-2 text-on-inverse **:focus-visible:outline-on-inverse lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:flex-nowrap lg:items-stretch lg:overflow-y-auto lg:px-5 lg:py-8">
        <div className="flex items-center gap-3 lg:px-3">
          <LogoMark title="Mientras Espero" className="h-6 w-auto lg:h-10" />
        </div>

        {/* order-last: en celular las secciones van en su propia fila, debajo de los botones */}
        <nav aria-label="Secciones del panel" className="order-last w-full lg:order-none lg:mt-10">
          <ul className="-mx-1 flex gap-0.5 overflow-x-auto px-1 py-2 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1 lg:p-0">
            {views.map((view) => (
              <li key={view.id} className="shrink-0">
                <a
                  href={`#${view.id}`}
                  aria-current={view.id === current.id ? 'page' : undefined}
                  className="group flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors -outline-offset-3 hover:bg-inverse-deep aria-[current=page]:bg-on-inverse aria-[current=page]:text-inverse aria-[current=page]:outline-inverse lg:gap-3 lg:px-4 lg:text-base"
                >
                  <Icon
                    name={view.icon}
                    className="size-5 transition-transform duration-300 group-hover:-rotate-8 group-hover:scale-110"
                  />
                  {view.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-x-1 lg:mt-auto lg:ml-0 lg:justify-between lg:pt-8">
          <div className="hidden w-full items-center gap-3 border-t border-on-inverse/25 px-1 pt-5 pb-3 lg:flex">
            <Portrait name={me.fullName} />
            <div className="min-w-0 leading-tight">
              <p className="font-medium wrap-anywhere">{me.fullName}</p>
              <p className="mt-0.5 text-sm text-on-inverse-soft">{ROLE_LABEL[me.role]}</p>
            </div>
          </div>
          <ThemeToggle onInverse />
          <LogoutButton onLogout={onLogout} onInverse />
        </div>
      </header>

      <main id="contenido" tabIndex={-1} className="px-5 py-8 outline-none md:px-10 md:py-12 lg:px-14">
        {/* key: al cambiar de sección se dibuja de nuevo y aparece con un movimiento corto */}
        <div key={current.id} className="aparece mx-auto max-w-5xl">
          {children}
        </div>
      </main>
    </div>
  )
}
