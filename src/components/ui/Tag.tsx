import { tagLabels } from '../../data/menu'
import type { TagId } from '../../types/menu'

// Estilo de cada etiqueta. Todas con borde punteado, como un boleto de teatro.
const tagStyles: Record<TagId, string> = {
  recomendado: 'bg-action text-on-action border-on-action/40',
  nuevo: 'bg-strong text-on-strong border-on-strong/40',
  'de-la-casa': 'bg-inverse-deep text-on-inverse border-on-inverse/40',
  vegetariano: 'bg-muted text-heading border-heading/40',
  vegano: 'bg-muted text-heading border-heading/40',
}

export function Tag({ id }: { id: TagId }) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border border-dashed px-2 py-0.5 text-[0.7rem] font-medium tracking-wider uppercase ${tagStyles[id]}`}
    >
      {tagLabels[id]}
    </span>
  )
}
