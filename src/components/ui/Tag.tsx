import { tagLabels } from '../../data/menu'
import type { TagId } from '../../types/menu'

// Estilo de cada etiqueta. Todas con borde punteado, como un boleto de teatro.
const tagStyles: Record<TagId, string> = {
  recomendado: 'bg-wine text-cream border-cream/40',
  nuevo: 'bg-burgundy-vintage text-cream border-cream/40',
  'de-la-casa': 'bg-oxblood text-cream border-cream/40',
  vegetariano: 'bg-cream-soft text-burgundy border-burgundy/40',
  vegano: 'bg-cream-soft text-burgundy border-burgundy/40',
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
