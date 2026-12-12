import { ButtonLink } from '../components/ui/ButtonLink'
import { HERO_IMAGE } from '../config/images'
import { useBranch } from '../context/content'
import { business } from '../data/business'
import { imageSrcSet, imageUrl } from '../lib/images'
import { buildWhatsAppUrl, ORDER_MESSAGE } from '../lib/whatsapp'

export function Hero() {
  const photoBranch = useBranch('reforma') // la foto es de la sucursal Reforma

  return (
    <section id="inicio" aria-labelledby="inicio-titulo">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-12 md:grid-cols-[1.1fr_1fr] md:gap-16 md:px-8 md:py-20">
        {/* ---------- Columna de texto ---------- */}
        <div>
          <p className="text-sm font-medium tracking-[0.2em] text-accent uppercase motion-safe:animate-fade-up">
            {business.tagline} · {business.city}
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

          {/* Con 2 sucursales, "Cómo llegar" lleva a la sección donde se elige cuál */}
          <a
            href="#ubicacion"
            className="mt-5 inline-flex min-h-11 items-center font-medium text-heading underline underline-offset-4 hover:text-accent"
          >
            Ver sucursales y horarios →
          </a>
        </div>

        {/* ---------- Columna de imagen: un "cuadro" de galería ---------- */}
        <figure className="mx-auto w-full max-w-sm md:max-w-md">
          {/* Marco: passe-partout crema + sombra de cuadro colgado */}
          <div className="bg-surface-raised p-3 shadow-frame ring-1 ring-line md:p-4">
            {/* Imagen principal: SIN loading="lazy" y con prioridad alta (es el LCP).
                srcSet y sizes DEBEN coincidir con el preload de index.html (vite.config.ts),
                por eso ambos salen de config/images.ts */}
            <img
              src={imageUrl(HERO_IMAGE.name, 960)}
              srcSet={imageSrcSet(HERO_IMAGE.name)}
              sizes={HERO_IMAGE.sizes}
              alt="Entrada de Mientras Espero: pasillo de paredes rojas con plantas, lámpara de globos, una pintura de rostros y un arco al fondo"
              width={960}
              height={1280}
              fetchPriority="high"
              className="aspect-3/4 w-full bg-strong object-cover"
            />
          </div>

          {/* Ficha de museo */}
          <figcaption className="mt-4 border-l-2 border-accent pl-3 text-sm">
            <span className="font-display italic">La entrada</span>
            <span className="block text-ink/80">
              Sucursal {photoBranch.name} · {photoBranch.address.street}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
