import { ButtonLink } from '../components/ui/ButtonLink'
import { LogoMark } from '../components/ui/LogoMark'
import { business } from '../data/business'
import { formatTime } from '../lib/format'
import { buildWhatsAppUrl, ORDER_MESSAGE } from '../lib/whatsapp'

// PENDIENTE: cuando tengamos la foto optimizada, reemplaza esta línea por:
// import heroImage from '../assets/images/hero.webp'
const heroImage: string | null = null

export function Hero() {
  const { hours } = business

  return (
    <section id="inicio" aria-labelledby="inicio-titulo">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-12 md:grid-cols-[1.1fr_1fr] md:gap-16 md:px-8 md:py-20">
        {/* ---------- Columna de texto ---------- */}
        <div>
          <p className="text-sm font-medium tracking-[0.2em] text-wine uppercase motion-safe:animate-fade-up">
            {business.tagline} · {business.address.city}
          </p>

          <h1
            id="inicio-titulo"
            className="mt-3 text-5xl leading-[1.05] font-semibold md:text-7xl motion-safe:animate-fade-up motion-safe:[animation-delay:100ms]"
          >
            {business.name}
          </h1>

          {/* Frase de la marca (propuesta, validar con el dueño) */}
          <p className="mt-5 max-w-md text-lg leading-relaxed md:text-xl motion-safe:animate-fade-up motion-safe:[animation-delay:200ms]">
            Café sin prisa, entre arte, teatro y piezas con historia.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap motion-safe:animate-fade-up motion-safe:[animation-delay:300ms]">
            <ButtonLink href="#menu">Ver menú</ButtonLink>
            <ButtonLink href={buildWhatsAppUrl(ORDER_MESSAGE)} variant="secondary" external>
              Pedir por WhatsApp
            </ButtonLink>
          </div>

          <a
            href={business.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-11 items-center font-medium text-burgundy underline underline-offset-4 hover:text-wine"
          >
            Cómo llegar →<span className="sr-only"> (abre Google Maps en una pestaña nueva)</span>
          </a>

          {/* Horario: lo primero que la gente quiere saber */}
          <p className="mt-6 flex items-center gap-2 text-sm">
            <span aria-hidden="true" className="size-2 rounded-full bg-wine" />
            Abierto {hours.label.toLowerCase()} · {formatTime(hours.opens)} – {formatTime(hours.closes)}
          </p>
        </div>

        {/* ---------- Columna de imagen: un "cuadro" de galería ---------- */}
        <figure className="mx-auto w-full max-w-sm md:max-w-md">
          {/* Marco: passe-partout crema + sombra de cuadro colgado */}
          <div className="bg-cream-ivory p-3 shadow-frame ring-1 ring-cream-dark md:p-4">
            {heroImage ? (
              <img
                src={heroImage}
                alt="Interior de Mientras Espero con su decoración vintage, pinturas y piezas de teatro"
                width={800}
                height={1000}
                fetchPriority="high"
                className="aspect-4/5 w-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex aspect-4/5 w-full flex-col items-center justify-center gap-4 bg-burgundy text-cream"
              >
                <LogoMark className="w-3/5" />
                <span className="text-xs tracking-[0.2em] text-cream-dark uppercase">
                  Foto del local pendiente
                </span>
              </div>
            )}
          </div>

          {/* Ficha de museo */}
          <figcaption className="mt-4 border-l-2 border-wine pl-3 text-sm">
            <span className="font-display italic">Sala principal</span>
            <span className="block text-burgundy-dark/80">
              {business.address.street}, {business.address.city}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
