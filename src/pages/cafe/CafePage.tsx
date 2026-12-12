import { Footer } from '../../components/layout/Footer'
import { Header } from '../../components/layout/Header'
import { SkipLink } from '../../components/layout/SkipLink'
import { StructuredData } from '../../components/seo/StructuredData'
import { useContent } from '../../context/content'
import { business } from '../../data/business'
import { buildStructuredData } from '../../lib/structuredData'
import { About } from '../../sections/About'
import { Contact } from '../../sections/Contact'
import { Gallery } from '../../sections/Gallery'
import { Hero } from '../../sections/Hero'
import { Location } from '../../sections/Location'
import { Menu } from '../../sections/Menu'

/** Página principal: Mientras Espero, café galería (index.html) */
export function CafePage() {
  const { branches, gallery } = useContent()
  // Datos para Google: los de la marca (fijos) con las casas al día (horarios de la API)
  const structuredData = buildStructuredData({ ...business, branches }, import.meta.env.VITE_SITE_URL)

  return (
    <>
      <StructuredData data={structuredData} />
      <SkipLink />
      <Header page="cafe" />
      {/* tabIndex={-1} permite que el SkipLink mueva el foco aquí */}
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero />
        <Menu
          eyebrow="Sala I · El menú"
          title="Nuestro menú"
          intro="Barra de espresso, tés, chais, alimentos y postres de la casa. Pide en tu mesa o por WhatsApp."
        />
        <About />
        <Gallery
          gallery={gallery}
          eyebrow="Sala III · Galería"
          title="Recorre el lugar"
          intro="Un vistazo a nuestra sucursal Reforma: sus salas, obras y mesas."
        />
        <Location />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
