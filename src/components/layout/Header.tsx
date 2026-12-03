import { useEffect, useState } from 'react'
import { CROSS_LINK, NAV_LINKS, type PageId } from '../../config/site'
import { buildWhatsAppUrl, ORDER_MESSAGE } from '../../lib/whatsapp'
import { LogoMark } from '../ui/LogoMark'
import { ThemeToggle } from '../ui/ThemeToggle'

const orderUrl = buildWhatsAppUrl(ORDER_MESSAGE)

interface HeaderProps {
  page: PageId // de qué página es este encabezado: define sus enlaces
  title: string // nombre junto al logo
}

export function Header({ page, title }: HeaderProps) {
  const navLinks = NAV_LINKS[page]
  const crossLink = CROSS_LINK[page]

  // Estado: ¿el menú móvil está abierto?
  const [isOpen, setIsOpen] = useState(false)

  // Efecto: mientras el menú esté abierto, la tecla Escape lo cierra.
  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    // Limpieza: quitamos el listener cuando el menú se cierra
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const closeMenu = () => setIsOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-line/60 bg-page/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 md:px-8">
        {/* Marca: logo + nombre. El logo es decorativo porque el nombre ya va en texto */}
        <a
          href="#inicio"
          onClick={closeMenu}
          className="flex items-center gap-2.5 font-display text-xl font-semibold whitespace-nowrap text-heading"
        >
          <LogoMark className="h-7 w-auto" />
          {title}
        </a>

        {/* Navegación de escritorio (oculta en móvil) */}
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-5 xl:gap-7">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm font-medium transition-colors hover:text-accent"
                >
                  {link.label}
                </a>
              </li>
            ))}
            {/* Enlace a la otra página: separado con una línea y con flecha, porque SALE de esta página */}
            <li className="border-l border-line pl-5 xl:pl-7">
              <a
                href={crossLink.href}
                className="text-sm font-semibold whitespace-nowrap text-accent transition-colors hover:text-heading"
              >
                {crossLink.label} <span aria-hidden="true">→</span>
              </a>
            </li>
          </ul>
        </nav>

        {/* Acciones: tema (siempre visible), WhatsApp (escritorio) y hamburguesa (móvil) */}
        <div className="flex items-center gap-1 lg:gap-3">
          <ThemeToggle />

          <a
            href={orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-11 items-center rounded-full bg-action px-5 text-sm font-medium whitespace-nowrap text-on-action transition-colors hover:bg-action-hover lg:inline-flex"
          >
            {/* Entre 1024 y 1279 px no cabe el texto completo: se ve "Pedir", pero
                sr-only mantiene "por WhatsApp" para el lector de pantalla (nombre completo siempre) */}
            Pedir<span className="sr-only xl:not-sr-only">&nbsp;por WhatsApp</span>
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>

          {/* Botón hamburguesa (solo móvil) */}
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="inline-flex size-11 items-center justify-center rounded-full text-heading lg:hidden"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {isOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Menú móvil: siempre existe en el HTML, pero oculto con `hidden` cuando está cerrado */}
      <div
        id="mobile-menu"
        hidden={!isOpen}
        className="border-t border-line/60 bg-page lg:hidden"
      >
        <nav aria-label="Principal móvil">
          <ul className="flex flex-col px-5 py-4">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={closeMenu}
                  className="flex min-h-12 items-center font-display text-2xl text-heading"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="mt-2 border-t border-line/60 pt-2">
              <a
                href={crossLink.href}
                onClick={closeMenu}
                className="flex min-h-12 items-center font-display text-2xl text-accent"
              >
                {crossLink.label} <span aria-hidden="true">&nbsp;→</span>
              </a>
            </li>
          </ul>
        </nav>
        <div className="px-5 pb-6">
          <a
            href={orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
            className="flex min-h-12 items-center justify-center rounded-full bg-action px-6 font-medium text-on-action"
          >
            Pedir por WhatsApp
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        </div>
      </div>
    </header>
  )
}
