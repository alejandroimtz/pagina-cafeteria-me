import { ButtonLink } from '../../components/ui/ButtonLink'
import { PAGES } from '../../config/site'
import { getBranch } from '../../data/business'

const foro = getBranch('foro')

// El número grande del póster es el número de la calle: "Dr. Ricardo Cacho Jiménez 109" → "109".
// Sale de los datos (única fuente de verdad), no se escribe a mano.
const streetNumber = foro.address.street.match(/(\d+)\s*$/)?.[1] ?? ''

/** Inicio del Foro con estilo de póster de festival de cine (dirección C). */
export function ForoHero() {
  return (
    <section id="inicio" aria-labelledby="inicio-titulo" className="relative overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-5 pt-12 pb-16 md:px-8 md:pt-20 md:pb-24">
        {/* Número gigante: puramente gráfico (aria-hidden). La dirección completa se lee más abajo. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[4.5rem] right-3 font-display text-[7rem] leading-none min-[375px]:text-[8.5rem] text-accent select-none md:top-6 md:right-8 md:text-[17rem]"
        >
          {streetNumber}
        </span>

        <p className="relative text-xs font-medium tracking-[0.25em] uppercase md:text-sm">Mientras Espero · Tehuacán</p>

        <h1
          id="inicio-titulo"
          className="relative mt-24 text-7xl leading-[0.9] md:mt-6 md:text-9xl motion-safe:animate-fade-up"
        >
          Foro
          <br />& Café
        </h1>

        {/* Barra de acento, como en los carteles */}
        <div aria-hidden="true" className="mt-6 h-1.5 w-24 bg-accent" />

        <p className="mt-6 max-w-md text-lg leading-relaxed md:text-xl">
          Películas, eventos y el menú de Mientras Espero, en el Centro de Tehuacán.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <ButtonLink href="#cartelera">Ver cartelera</ButtonLink>
          <ButtonLink href={PAGES.cafe.path} variant="secondary">
            Conoce el café galería
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
