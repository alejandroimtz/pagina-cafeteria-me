import type { ReactNode } from 'react'

interface SectionHeadingProps {
  /** Etiqueta tipo ficha de museo: "Sala I · El menú" */
  eyebrow: string
  title: string
  /** id del <h2>, para conectarlo con aria-labelledby de la sección */
  id: string
  /** Texto introductorio opcional */
  children?: ReactNode
}

// Encabezado común de todas las secciones (excepto Inicio, que tiene el <h1>).
export function SectionHeading({ eyebrow, title, id, children }: SectionHeadingProps) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-medium tracking-[0.2em] text-accent uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-4xl font-semibold md:text-5xl">
        {title}
      </h2>
      {children && <div className="mt-4 text-lg leading-relaxed">{children}</div>}
    </div>
  )
}
