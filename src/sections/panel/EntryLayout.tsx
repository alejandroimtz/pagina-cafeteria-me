import type { ReactNode } from 'react'
import { LogoMark } from '../../components/ui/LogoMark'
import { ThemeToggle } from '../../components/ui/ThemeToggle'
import { Icon } from '../../components/ui/Icon'
import { business } from '../../data/business'

interface EntryLayoutProps {
  /** Botón extra arriba a la derecha (Salir) */
  action?: ReactNode
  children: ReactNode
}

/**
 * La entrada del panel: de un lado la marca y del otro el formulario.
 * En celular, la marca queda arriba como una franja.
 */
export function EntryLayout({ action, children }: EntryLayoutProps) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[34%_1fr] lg:grid-rows-1">
      <div className="relative flex h-52 flex-col justify-end overflow-hidden bg-inverse px-5 py-5 text-on-inverse md:px-10 lg:sticky lg:top-0 lg:h-dvh lg:px-10 lg:py-10">
        {/* Logo gigante como marca de agua, igual que en Contacto, pero entero (decorativo) */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <LogoMark className="marca-de-agua h-44 w-auto text-on-inverse/8 lg:h-auto lg:w-[94%]" />
        </div>
        <p className="relative font-display text-2xl font-semibold lg:text-3xl xl:text-4xl">{business.name}</p>
        <p className="relative mt-1 text-on-inverse-soft lg:text-lg">
          {business.tagline} en {business.city}
        </p>
      </div>

      <div className="flex flex-col px-5 py-4 md:px-10 lg:px-14 lg:py-6">
        <header className="flex flex-wrap items-center gap-x-2">
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="ml-auto inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            Ver sitio
            <span className="sr-only">(se abre en una pestaña nueva)</span>
            <Icon name="external" className="size-4" />
          </a>
          <ThemeToggle />
          {action}
        </header>
        <main id="contenido" tabIndex={-1} className="m-auto w-full max-w-md py-8 outline-none">
          {children}
        </main>
      </div>
    </div>
  )
}
