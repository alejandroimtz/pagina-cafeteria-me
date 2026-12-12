import { SectionHeading } from '../../components/ui/SectionHeading'
import { TicketBadge } from '../../components/ui/TicketBadge'
import { useBranch } from '../../context/content'
import { describePrice, describeTime, filmCredits, kindLabel, relativeDay, showingDate } from '../../lib/cartelera'
import type { Showing } from '../../types/cartelera'

interface CarteleraProps {
  /** true: la API no respondió, así que no sabemos qué funciones hay */
  failed: boolean
  /** Funciones ya filtradas y ordenadas (sin la destacada) */
  showings: Showing[]
  today: string
  /** Si hay destacada arriba, el mensaje de lista vacía cambia */
  hasFeatured: boolean
}

/**
 * Ocupa el lugar de Destacado + Cartelera mientras responde la API.
 * Mide al menos una pantalla (min-h-dvh): así, al llegar los datos, no se mueve nada de lo que
 * la persona ya estaba viendo (el "layout shift" o CLS que mide Google).
 */
export function CarteleraLoading() {
  return (
    <section id="cartelera" aria-labelledby="cartelera-titulo" className="min-h-dvh bg-page-alt/60 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading eyebrow="En pantalla" title="Cartelera" id="cartelera-titulo">
          <p role="status">Cargando las próximas funciones…</p>
        </SectionHeading>
      </div>
    </section>
  )
}

/** Cartelera del Foro: películas y eventos de hoy en adelante, con estilo de créditos de cine. */
export function Cartelera({ failed, showings, today, hasFeatured }: CarteleraProps) {
  const { instagram } = useBranch('foro')
  const hasSamples = showings.some((showing) => showing.isSample)

  return (
    <section id="cartelera" aria-labelledby="cartelera-titulo" className="bg-page-alt/60 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading eyebrow="En pantalla" title="Cartelera" id="cartelera-titulo">
          <p>Películas y eventos de los próximos días. Los horarios pueden cambiar: confírmalos antes de venir.</p>
        </SectionHeading>

        {hasSamples && (
          <p className="mt-8 max-w-2xl rounded-sm border border-dashed border-heading/50 px-4 py-3 text-sm">
            <strong className="font-semibold text-heading">Programación de ejemplo.</strong> Las funciones reales se
            anunciarán aquí y en nuestro <InstagramLink href={instagram} />.
          </p>
        )}

        {failed ? (
          <p role="status" className="mt-10 text-lg">
            No pudimos cargar la cartelera en este momento. Vuelve a intentarlo en unos minutos o consulta las
            funciones en nuestro <InstagramLink href={instagram} />.
          </p>
        ) : showings.length > 0 ? (
          <ul className="mt-10 border-b border-line">
            {showings.map((showing) => (
              <ShowingRow key={showing.id} showing={showing} today={today} />
            ))}
          </ul>
        ) : (
          <p className="mt-10 text-lg">
            Por ahora no hay {hasFeatured ? 'otras funciones anunciadas' : 'funciones anunciadas'}. Síguenos en
            Instagram para enterarte de las próximas.
          </p>
        )}
      </div>
    </section>
  )
}

/** "Instagram" como enlace o, si la casa no tiene cuenta, como texto. */
function InstagramLink({ href }: { href: string | null }) {
  if (!href) return 'Instagram'
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-accent underline underline-offset-4 hover:text-heading"
    >
      Instagram
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  )
}

function ShowingRow({ showing, today }: { showing: Showing; today: string }) {
  const date = showingDate(showing.date)
  const relative = relativeDay(showing.date, today)
  const credits = filmCredits(showing)

  return (
    <li className="grid grid-cols-[4rem_1fr] gap-x-5 gap-y-4 border-t border-line py-8 md:grid-cols-[6rem_1fr_12rem] md:gap-x-8">
      {/* Fecha: el visual (aria-hidden) es abreviado; el lector de pantalla oye la fecha completa */}
      <time dateTime={showing.time ? `${showing.date}T${showing.time}` : showing.date} className="text-center">
        <span aria-hidden="true" className="block text-xs font-medium tracking-[0.2em] uppercase">
          {date.weekday}
        </span>
        <span aria-hidden="true" className="block font-display text-5xl leading-none text-heading md:text-6xl">
          {date.day}
        </span>
        <span aria-hidden="true" className="block text-xs font-medium tracking-[0.2em] uppercase">
          {date.month}
        </span>
        <span className="sr-only">{date.long}</span>
      </time>

      <div>
        <p className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.2em] text-accent uppercase">
          {kindLabel(showing)}
          {relative && <TicketBadge className="border-on-action/40 bg-action text-on-action">{relative}</TicketBadge>}
          {showing.isSample && <TicketBadge className="border-heading/50 text-heading">Ejemplo</TicketBadge>}
        </p>
        <h3 className="mt-2 text-3xl leading-none md:text-4xl">{showing.title}</h3>
        {credits && <p className="mt-2 text-sm">{credits}</p>}
        {showing.description && <p className="mt-3 max-w-xl leading-relaxed">{showing.description}</p>}
      </div>

      {/* dl = lista de "dato: valor". Los dt van ocultos porque visualmente ya se entiende. */}
      <dl className="col-start-2 flex flex-wrap gap-x-6 gap-y-1 md:col-start-3 md:flex-col md:text-right">
        <div>
          <dt className="sr-only">Hora</dt>
          <dd className="font-medium text-heading">{describeTime(showing.time)}</dd>
        </div>
        <div>
          <dt className="sr-only">Entrada</dt>
          <dd>{describePrice(showing.price)}</dd>
        </div>
      </dl>
    </li>
  )
}
