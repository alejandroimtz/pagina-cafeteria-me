import { Footer } from '../../components/layout/Footer'
import { Header } from '../../components/layout/Header'
import { SkipLink } from '../../components/layout/SkipLink'
import { StructuredData } from '../../components/seo/StructuredData'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { OpenStatus } from '../../components/ui/OpenStatus'
import { ScheduleList } from '../../components/ui/ScheduleList'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { business, getBranch } from '../../data/business'
import { foroTimeZone } from '../../data/cartelera'
import { foroGallery } from '../../data/gallery'
import { useCartelera } from '../../hooks/useCartelera'
import { imageUrl } from '../../lib/images'
import { directionsUrl, fullAddress } from '../../lib/maps'
import { buildForoStructuredData } from '../../lib/structuredData'
import { Gallery } from '../../sections/Gallery'
import { Menu } from '../../sections/Menu'
import { Cartelera } from '../../sections/foro/Cartelera'
import { Destacado } from '../../sections/foro/Destacado'
import { ForoHero } from '../../sections/foro/ForoHero'

const foro = getBranch('foro')
const siteUrl = import.meta.env.VITE_SITE_URL
// Foto del sitio → URL completa (imageUrl da "/assets/foto-960-hash.webp"; Google necesita el dominio)
const absoluteImageUrl = (name: string) => new URL(imageUrl(name, 960), siteUrl).href

/**
 * Página del Foro (foro/index.html). Usa el tema "póster de festival" porque
 * su HTML lleva data-brand="foro".
 */
export function ForoPage() {
  // La página calcula la cartelera una vez y reparte: la destacada a su panel, el resto a la lista
  const { today, upcoming, featured, rest } = useCartelera()
  // Datos para Google: la sucursal y sus funciones (las de EJEMPLO se descartan adentro)
  const structuredData = buildForoStructuredData(business, {
    siteUrl,
    venue: foro,
    timeZone: foroTimeZone,
    showings: upcoming,
    imageUrlFor: absoluteImageUrl,
  })

  return (
    <>
      <StructuredData data={structuredData} />
      <SkipLink />
      <Header page="foro" />
      <main id="contenido" tabIndex={-1} className="outline-none">
        {/* Bandas: inicio (page) → destacada (pantalla oscura) → cartelera (franja) → menú (page)
            → galería (franja) → visítanos (page) */}
        <ForoHero />
        {/* && : si no hay destacada (null), no se pinta nada */}
        {featured && <Destacado showing={featured} today={today} />}
        <Cartelera showings={rest} today={today} hasFeatured={featured !== null} />
        {/* El MISMO menú que Reforma (mismos datos); cambian los textos y el mensaje de WhatsApp */}
        <Menu
          eyebrow="Dulcería · El menú"
          title="Para acompañar la función"
          intro="El mismo menú de Mientras Espero: café, tés, chais, alimentos y postres. Pide en tu mesa o por WhatsApp."
          orderBranch={foro.name}
          band={false}
        />
        <Gallery
          gallery={foroGallery}
          eyebrow="Fotogramas"
          title="El foro por dentro"
          intro="Carteles, el patio y la biblioteca de nuestro Foro&Café."
          featured
        />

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
