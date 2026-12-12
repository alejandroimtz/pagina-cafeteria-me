import type { ComponentProps } from 'react'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'small' | 'quiet'
}

const variantClasses = {
  primary: 'min-h-12 bg-action px-7 text-on-action hover:bg-action-hover',
  secondary: 'min-h-12 border-2 border-heading px-7 text-heading hover:bg-strong hover:text-on-strong',
  small: 'min-h-11 px-4 text-sm text-heading ring-1 ring-line hover:bg-muted',
  // Sin borde: para varias acciones juntas, que no griten
  quiet: 'min-h-11 px-3 text-sm text-heading hover:bg-muted',
}

/** Botón de acción. (Para navegar se usa ButtonLink, que es un <a>.) */
export function Button({ variant = 'primary', type = 'button', className = '', ...props }: ButtonProps) {
  return (
    <button
      // type="button" por defecto: dentro de un <form>, el de HTML es "submit" y enviaría sin querer
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition active:scale-97 disabled:cursor-wait disabled:opacity-60 ${variantClasses[variant]} ${className}`}
      {...props}
    />
  )
}
