import { Footer } from '../../components/layout/Footer'
import { Header } from '../../components/layout/Header'
import { SkipLink } from '../../components/layout/SkipLink'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { OpenStatus } from '../../components/ui/OpenStatus'
import { ScheduleList } from '../../components/ui/ScheduleList'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { getBranch } from '../../data/business'
import { foroGallery } from '../../data/gallery'
import { useCartelera } from '../../hooks/useCartelera'
import { directionsUrl, fullAddress } from '../../lib/maps'
import { Gallery } from '../../sections/Gallery'
import { Cartelera } from '../../sections/foro/Cartelera'
import { Destacado } from '../../sections/foro/Destacado'
import { ForoHero } from '../../sections/foro/ForoHero'

const foro = getBranch('foro')

/**
 * Página del Foro (foro/index.html). Usa el tema "póster de festival" porque
 * su HTML lleva data-brand="foro". El menú llega en la siguiente parte.
 */
export function ForoPage() {
  // La página calcula la cartelera una vez y reparte: la destacada a su panel, el resto a la lista
  const { today, featured, rest } = useCartelera()

  return (
    <>
      <SkipLink />
      <Header page="foro" />
      <main id="contenido" tabIndex={-1} className="outline-none">
        {/* Bandas: inicio (page) → destacada (pantalla oscura) → cartelera (franja) → galería (page) → visítanos (franja) */}
        <ForoHero />
        {/* && : si no hay destacada (null), no se pinta nada */}
        {featured && <Destacado showing={featured} today={today} />}
        <Cartelera showings={rest} today={today} hasFeatured={featured !== null} />
        <Gallery
          gallery={foroGallery}
          eyebrow="Fotogramas"
          title="El foro por dentro"
          intro="Carteles, el patio y la biblioteca de nuestro Foro&Café."
          featured
          band={false}
        />

        <section id="visitanos" aria-labelledby="visitanos-titulo" className="bg-page-alt/60 py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <SectionHeading eyebrow="Visítanos" title="Dónde encontrarnos" id="visitanos-titulo" />
            <div className="mt-8 flex flex-col items-start gap-5">
              <OpenStatus hours={foro.hours} />
              <address className="not-italic">{fullAddress(foro)}</address>
              <ScheduleList schedule={foro.hours.schedule} />
              <ButtonLink href={directionsUrl(foro)} external>
                Cómo llegar
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
