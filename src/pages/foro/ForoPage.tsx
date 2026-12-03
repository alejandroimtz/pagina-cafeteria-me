import { Footer } from '../../components/layout/Footer'
import { Header } from '../../components/layout/Header'
import { SkipLink } from '../../components/layout/SkipLink'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { OpenStatus } from '../../components/ui/OpenStatus'
import { ScheduleList } from '../../components/ui/ScheduleList'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { PAGES } from '../../config/site'
import { getBranch } from '../../data/business'
import { directionsUrl, fullAddress } from '../../lib/maps'

const foro = getBranch('foro')

/**
 * Página del Foro (foro/index.html).
 * Parte 1 del sprint 2: estructura base. El diseño de cine (parte 2),
 * la cartelera (parte 3) y el menú (parte 4) se agregan después.
 */
export function ForoPage() {
  return (
    <>
      <SkipLink />
      <Header page="foro" title={foro.name} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <section id="inicio" aria-labelledby="inicio-titulo" className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
          <p className="text-sm font-medium tracking-[0.2em] text-accent uppercase">Mientras Espero</p>
          <h1 id="inicio-titulo" className="mt-3 text-5xl leading-[1.05] font-semibold md:text-7xl">
            {foro.name}
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed md:text-xl">
            Café, películas y eventos en el Centro de Tehuacán.
          </p>
          <ButtonLink href={PAGES.cafe.path} variant="secondary" className="mt-8">
            Conoce el café galería
          </ButtonLink>
        </section>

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
