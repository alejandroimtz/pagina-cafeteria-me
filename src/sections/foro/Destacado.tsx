import { ButtonLink } from '../../components/ui/ButtonLink'
import { TicketBadge } from '../../components/ui/TicketBadge'
import {
  describePrice,
  describeTime,
  filmCredits,
  kindLabel,
  relativeDay,
  showingDate,
} from '../../lib/cartelera'
import { imageSrcSet, imageUrl } from '../../lib/images'
import { buildWhatsAppUrl } from '../../lib/whatsapp'
import type { Showing } from '../../types/cartelera'

interface DestacadoProps {
  showing: Showing
  today: string
}

/**
 * Función destacada: panel oscuro a todo lo ancho, como la pantalla de una sala.
 * La página solo lo muestra si hay una función con `featured: true`.
 */
export function Destacado({ showing, today }: DestacadoProps) {
  const date = showingDate(showing.date)
  const relative = relativeDay(showing.date, today)
  const credits = filmCredits(showing)
  // Mensaje ya escrito para WhatsApp: "…sobre «Amélie» del sábado, 5 de diciembre."
  const askUrl = buildWhatsAppUrl(`¡Hola! Quiero información sobre «${showing.title}» del ${date.long}.`)

  return (
    <section id="destacado" aria-labelledby="destacado-titulo" className="bg-inverse text-on-inverse-soft">
      <div
        className={`mx-auto grid max-w-6xl gap-10 px-5 py-16 md:items-center md:gap-14 md:px-8 md:py-24 ${showing.image ? 'md:grid-cols-[5fr_7fr]' : ''}`}
      >
        {showing.image && (
          // Marco delgado y sombra: la foto como un cartel colgado
          <div className="mx-auto w-full max-w-sm bg-on-inverse/10 p-2 ring-1 ring-on-inverse/20 md:max-w-none">
            <img
              loading="lazy"
              decoding="async"
              src={imageUrl(showing.image.name, 720)}
              srcSet={imageSrcSet(showing.image.name)}
              sizes="(min-width: 1024px) 430px, (min-width: 768px) 40vw, min(92vw, 384px)"
              alt={showing.image.alt}
              width={480}
              height={640}
              className="aspect-3/4 w-full bg-inverse-deep object-cover"
            />
          </div>
        )}

        <div>
          <p className="flex flex-wrap items-center gap-3 text-sm font-medium tracking-[0.25em] text-on-inverse uppercase">
            <span aria-hidden="true" className="h-px w-10 bg-on-inverse" />
            Función destacada
            {showing.isSample && <TicketBadge className="border-on-inverse/60 text-on-inverse">Ejemplo</TicketBadge>}
          </p>

          <p className="mt-8 flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.2em] uppercase">
            {kindLabel(showing)}
            {relative && <TicketBadge className="border-inverse/40 bg-on-inverse text-inverse">{relative}</TicketBadge>}
          </p>
          <h2 id="destacado-titulo" className="mt-3 text-6xl leading-[0.9] text-on-inverse md:text-8xl">
            {showing.title}
          </h2>
          {credits && <p className="mt-4 text-sm md:text-base">{credits}</p>}
          {showing.description && (
            <p className="mt-5 max-w-lg text-lg leading-relaxed">{showing.description}</p>
          )}

          {/* Talón del boleto: fecha, hora y entrada en tres columnas */}
          <dl className="mt-8 grid grid-cols-1 border-y border-dashed border-on-inverse/40 sm:grid-cols-3">
            {[
              { label: 'Fecha', value: date.long },
              { label: 'Hora', value: describeTime(showing.time) },
              { label: 'Entrada', value: describePrice(showing.price) },
            ].map((item, index) => (
              <div
                key={item.label}
                className={`py-4 sm:px-5 sm:first:pl-0 ${index > 0 ? 'border-t border-dashed border-on-inverse/40 sm:border-t-0 sm:border-l' : ''}`}
              >
                <dt className="text-xs tracking-[0.2em] uppercase">{item.label}</dt>
                <dd className="mt-1 font-medium text-on-inverse first-letter:uppercase">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink href={askUrl} variant="inverse" external>
              Preguntar por WhatsApp
            </ButtonLink>
            <ButtonLink href="#cartelera" variant="inverse-outline">
              Ver toda la cartelera
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}
