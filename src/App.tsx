// Pantalla TEMPORAL para comprobar colores y fuentes.
// En la parte 3 la reemplazamos por el layout real.
const swatches = [
  { name: 'burgundy', className: 'bg-burgundy' },
  { name: 'burgundy-vintage', className: 'bg-burgundy-vintage' },
  { name: 'wine', className: 'bg-wine' },
  { name: 'oxblood', className: 'bg-oxblood' },
  { name: 'burgundy-dark', className: 'bg-burgundy-dark' },
  { name: 'cream-ivory', className: 'bg-cream-ivory' },
  { name: 'cream-soft', className: 'bg-cream-soft' },
  { name: 'cream-warm', className: 'bg-cream-warm' },
  { name: 'cream-dark', className: 'bg-cream-dark' },
]

function App() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <p className="text-sm font-medium tracking-[0.2em] text-wine uppercase">
        Sala I · Prueba de tema
      </p>
      <h1 className="mt-2 text-4xl md:text-6xl">Mientras Espero</h1>
      <p className="mt-4 text-lg">
        Café galería en Tehuacán. Este párrafo usa DM Sans; el título usa Fraunces.
      </p>

      <a
        href="#colores"
        className="mt-8 inline-flex min-h-11 items-center rounded-full bg-wine px-6 font-medium text-cream transition-colors hover:bg-burgundy"
      >
        Ver menú
      </a>

      <ul id="colores" className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {swatches.map((swatch) => (
          <li key={swatch.name} className="overflow-hidden rounded-lg bg-cream shadow-frame">
            <div className={`h-20 ${swatch.className}`} />
            <p className="px-3 py-2 text-sm">{swatch.name}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
