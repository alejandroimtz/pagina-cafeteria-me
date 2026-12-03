import type { ReactNode } from 'react'

// Un enlace con apariencia de botón.
// Es un <a> (y no un <button>) porque LLEVA a otro lugar: una sección, WhatsApp, Maps.
// Regla: si navega -> <a>; si ejecuta una acción en la página -> <button>.

type Variant = 'primary' | 'secondary' | 'inverse' | 'inverse-outline'

interface ButtonLinkProps {
  href: string
  children: ReactNode
  variant?: Variant
  /** true si el enlace sale del sitio: abre pestaña nueva de forma segura */
  external?: boolean
  className?: string
}

const baseClasses =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 font-medium transition-colors'

const variantClasses: Record<Variant, string> = {
  primary: 'bg-action text-on-action hover:bg-action-hover',
  secondary: 'border-2 border-heading text-heading hover:bg-strong hover:text-on-strong',
  // Para usar dentro de paneles invertidos (bg-inverse / bg-inverse-deep)
  inverse: 'bg-on-inverse text-inverse hover:bg-on-inverse-soft',
  'inverse-outline': 'border-2 border-on-inverse/70 text-on-inverse hover:bg-on-inverse hover:text-inverse',
}

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  external = false,
  className = '',
}: ButtonLinkProps) {
  return (
    <a
      href={href}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
    >
      {children}
      {external && <span className="sr-only"> (se abre en una pestaña nueva)</span>}
    </a>
  )
}
