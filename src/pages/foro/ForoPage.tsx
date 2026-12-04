import { Footer } from '../../components/layout/Footer'
import { Header } from '../../components/layout/Header'
import { SkipLink } from '../../components/layout/SkipLink'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { OpenStatus } from '../../components/ui/OpenStatus'
import { ScheduleList } from '../../components/ui/ScheduleList'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { getBranch } from '../../data/business'
import { foroGallery } from '../../data/gallery'
import { Gallery } from '../../sections/Gallery'
import { directionsUrl, fullAddress } from '../../lib/maps'
import { ForoHero } from '../../sections/foro/ForoHero'

const foro = getBranch('foro')

/**
 * Página del Foro (foro/index.html). Usa el tema "póster de festival" porque
 * su HTML lleva data-brand="foro". La cartelera y el menú llegan en las siguientes partes.
 */
export function ForoPage() {
  return (
    <>
      <SkipLink />
      <Header page="foro" title={foro.name} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <ForoHero />

        <Gallery
          gallery={foroGallery}
          eyebrow="Fotogramas"
          title="El foro por dentro"
          intro="Carteles, el patio y la biblioteca de nuestro Foro&Café."
          featured
        />

        {/* Sin fondo: las bandas alternan inicio (page) → galería (page-alt) → visítanos (page) */}
        <section id="visitanos" aria-labelledby="visitanos-titulo" className="py-16 md:py-24">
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
