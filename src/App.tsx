import { Header } from './components/layout/Header'

// Secciones de relleno TEMPORALES para probar la navegación.
// En la fase 3 cada una se reemplaza por su componente real.
const placeholderSections = [
  { id: 'inicio', title: 'Inicio' },
  { id: 'menu', title: 'Menú' },
  { id: 'nosotros', title: 'Nosotros' },
  { id: 'galeria', title: 'Galería' },
  { id: 'ubicacion', title: 'Ubicación' },
  { id: 'contacto', title: 'Contacto' },
]

function App() {
  return (
    <>
      <Header />
      <main id="contenido">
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
    </>
  )
}

export default App
