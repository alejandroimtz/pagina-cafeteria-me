import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { SkipLink } from './components/layout/SkipLink'
import { About } from './sections/About'
import { Gallery } from './sections/Gallery'
import { Hero } from './sections/Hero'
import { Location } from './sections/Location'
import { Menu } from './sections/Menu'

// Secciones de relleno TEMPORALES: se reemplazan una por una en la fase 3.
const placeholderSections = [
  { id: 'contacto', title: 'Contacto' },
]

function App() {
  return (
    <>
      <SkipLink />
      <Header />
      {/* tabIndex={-1} permite que el SkipLink mueva el foco aquí */}
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero />
        <Menu />
        <About />
        <Gallery />
        <Location />
        {placeholderSections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="mx-auto flex min-h-[70vh] max-w-6xl items-center border-b border-cream-dark px-5 md:px-8"
          >
            <h2 className="text-4xl">{section.title}</h2>
          </section>
        ))}
      </main>
      <Footer />
    </>
  )
}

export default App
