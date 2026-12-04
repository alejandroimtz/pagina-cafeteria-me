import { Footer } from '../../components/layout/Footer'
import { Header } from '../../components/layout/Header'
import { SkipLink } from '../../components/layout/SkipLink'
import { StructuredData } from '../../components/seo/StructuredData'
import { business } from '../../data/business'
import { cafeGallery } from '../../data/gallery'
import { buildStructuredData } from '../../lib/structuredData'
import { About } from '../../sections/About'
import { Contact } from '../../sections/Contact'
import { Gallery } from '../../sections/Gallery'
import { Hero } from '../../sections/Hero'
import { Location } from '../../sections/Location'
import { Menu } from '../../sections/Menu'

// Se calcula UNA vez al cargar el módulo: los datos del negocio no cambian mientras la página está abierta
const structuredData = buildStructuredData(business, import.meta.env.VITE_SITE_URL)

/** Página principal: Mientras Espero, café galería (index.html) */
export function CafePage() {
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
          gallery={cafeGallery}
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
