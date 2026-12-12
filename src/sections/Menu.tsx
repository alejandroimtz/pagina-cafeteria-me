import { useRef, useState, type KeyboardEvent } from 'react'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Tag } from '../components/ui/Tag'
import { useContent } from '../context/content'
import { formatPrice } from '../lib/format'
import { buildWhatsAppUrl } from '../lib/whatsapp'
import type { MenuGroup, MenuItem } from '../types/menu'

interface MenuProps {
  eyebrow: string
  title: string
  intro: string
  /** Sucursal que se menciona en el mensaje de WhatsApp ("en Foro&Café"). Sin ella, mensaje general. */
  orderBranch?: string
  /** true (por defecto): fondo de franja. false: fondo de la página, para alternar bandas. */
  band?: boolean
}

/**
 * Menú con pestañas. Lo usan las dos casas con los MISMOS datos (useContent):
 * si cambia un precio, cambia en las dos páginas.
 */
export function Menu({ eyebrow, title, intro, orderBranch, band = true }: MenuProps) {
  const { menu } = useContent()
  // Qué pestaña eligió la persona. Si esa categoría ya no existe en los datos nuevos, la primera.
  const [selectedId, setSelectedId] = useState(menu[0].id)
  const activeId = menu.some((category) => category.id === selectedId) ? selectedId : menu[0].id

  // Referencias a los botones de pestaña, para mover el foco con las flechas.
  // useRef es como guardar un FocusNode en Flutter: no provoca redibujado.
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  // Navegación con teclado del patrón "pestañas" (WAI-ARIA):
  // ← → cambian de pestaña, Inicio/Fin van a la primera/última.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = menu.findIndex((category) => category.id === activeId)
    const lastIndex = menu.length - 1

    const nextIndexByKey: Record<string, number> = {
      ArrowRight: currentIndex === lastIndex ? 0 : currentIndex + 1,
      ArrowLeft: currentIndex === 0 ? lastIndex : currentIndex - 1,
      Home: 0,
      End: lastIndex,
    }

    const nextIndex = nextIndexByKey[event.key]
    if (nextIndex === undefined) return // otra tecla: no hacemos nada

    event.preventDefault()
    setSelectedId(menu[nextIndex].id)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <section id="menu" aria-labelledby="menu-titulo" className={`py-16 md:py-24 ${band ? 'bg-page-alt/60' : ''}`}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} id="menu-titulo">
          <p>{intro}</p>
        </SectionHeading>

        {/* ---------- Pestañas ---------- */}
        <div
          role="tablist"
          aria-label="Categorías del menú"
          onKeyDown={handleKeyDown}
          className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0"
        >
          {menu.map((category, index) => {
            const isActive = category.id === activeId
            return (
              <button
                key={category.id}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                type="button"
                role="tab"
                id={`tab-${category.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${category.id}`}
                // Solo la pestaña activa entra en el recorrido de Tab; las demás, con flechas
                tabIndex={isActive ? 0 : -1}
                onClick={() => setSelectedId(category.id)}
                className={`min-h-11 shrink-0 rounded-full border-2 px-5 font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-strong bg-strong text-on-strong'
                    : 'border-line text-heading hover:border-heading'
                }`}
              >
                {category.title}
              </button>
            )
          })}
        </div>

        {/* ---------- Paneles: TODOS están en el HTML (bueno para SEO); se ocultan con hidden ---------- */}
        {menu.map((category) => (
          <div
            key={category.id}
            role="tabpanel"
            id={`panel-${category.id}`}
            aria-labelledby={`tab-${category.id}`}
            hidden={category.id !== activeId}
            tabIndex={0}
            className="mt-8"
          >
            {category.note && (
              <p className="mb-8 border-l-2 border-accent bg-surface px-4 py-3 text-sm">{category.note}</p>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              {category.groups.map((group) => (
                <MenuGroupCard key={group.id} group={group} orderBranch={orderBranch} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ---------- Tarjeta de un grupo: "Croissants", "Té"... ----------
function MenuGroupCard({ group, orderBranch }: { group: MenuGroup; orderBranch?: string }) {
  return (
    // Doble borde: guiño a las cartas de menú impresas de antes
    <article className="border-4 border-double border-line bg-surface p-5 shadow-frame md:p-7">
      <h3 className="text-2xl font-semibold">{group.title}</h3>
      {group.description && <p className="mt-1 text-sm italic">{group.description}</p>}

      <ul className="mt-4 divide-y divide-line/60">
        {group.items.map((item) => (
          <MenuItemRow key={item.id} item={item} groupTitle={group.title} orderBranch={orderBranch} />
        ))}
      </ul>
    </article>
  )
}

// ---------- Un producto ----------
interface MenuItemRowProps {
  item: MenuItem
  groupTitle: string
  orderBranch?: string
}

function MenuItemRow({ item, groupTitle, orderBranch }: MenuItemRowProps) {
  const price = formatPrice(item.price)
  // Las dos casas comparten WhatsApp: si la página es de una sucursal, el mensaje lo dice
  const where = orderBranch ? ` en ${orderBranch}` : ''
  const orderUrl = buildWhatsAppUrl(`¡Hola! Me gustaría pedir${where}: ${item.name} (${groupTitle}) - ${price}`)

  return (
    <li className="py-4">
      {/* Nombre ······ precio (línea punteada como en las cartas vintage) */}
      <div className="flex items-baseline gap-2">
        <h4 className="font-display text-lg font-medium text-heading">{item.name}</h4>
        <span aria-hidden="true" className="min-w-4 flex-1 border-b-2 border-dotted border-line" />
        <span className="font-semibold tabular-nums">{price}</span>
      </div>

      {/* Descripción y etiquetas a la izquierda, "Pedir" a la derecha: ahorra una línea por producto */}
      <div className="flex items-center gap-3">
        <div className="flex-1">
          {item.description && <p className="mt-1 text-sm leading-relaxed">{item.description}</p>}
          {item.tags && item.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <Tag key={tag} id={tag} />
              ))}
            </div>
          )}
        </div>

        <a
          href={orderUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          Pedir
          <span className="sr-only">
            {' '}
            {item.name} por WhatsApp (se abre en una pestaña nueva)
          </span>
          <span aria-hidden="true">&nbsp;→</span>
        </a>
      </div>
    </li>
  )
}
