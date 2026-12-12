import { SectionHeading } from '../components/ui/SectionHeading'
import { useBranch } from '../context/content'
import type { GalleryData } from '../data/gallery'
import { imageSrcSet, imageUrl } from '../lib/images'

interface GalleryProps {
  gallery: GalleryData
  eyebrow: string
  title: string
  intro: string // frase antes del enlace a Instagram
  /** true: la primera foto se muestra en grande (2 columnas; en tablet y escritorio, 2×2). */
  featured?: boolean
  /** true (por defecto): fondo de franja (page-alt). false: fondo de la página, para alternar bandas. */
  band?: boolean
}

// Ancho aproximado de cada foto según la pantalla, para que el navegador elija el tamaño del srcset
const SIZES = {
  normal: '(min-width: 1024px) 270px, (min-width: 768px) 33vw, 50vw',
  small: '(min-width: 1024px) 260px, (min-width: 768px) 22vw, 50vw', // cuadrícula de 4 con destacada
  featured: '(min-width: 1024px) 544px, (min-width: 768px) 46vw, 100vw',
}

/** Galería de fotos de una sucursal. La usan la cafetería y el Foro con datos distintos. */
export function Gallery({ gallery, eyebrow, title, intro, featured = false, band = true }: GalleryProps) {
  const branch = useBranch(gallery.branchId)

  return (
    <section
      id="galeria"
      aria-labelledby="galeria-titulo"
      className={`py-16 md:py-24 ${band ? 'bg-page-alt/60' : ''}`}
    >
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} id="galeria-titulo">
          <p>
            {intro}{' '}
            {branch.instagram && (
              <a
                href={branch.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent underline underline-offset-4 hover:text-heading"
              >
                Más fotos en Instagram
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            )}
          </p>
        </SectionHeading>

        <ul
          className={`mt-10 grid grid-cols-2 gap-4 md:gap-6 ${featured ? 'md:grid-cols-4' : 'md:grid-cols-3 lg:grid-cols-4'}`}
        >
          {gallery.photos.map((photo, index) => {
            const isFeatured = featured && index === 0
            return (
              <li key={photo.name} className={isFeatured ? 'col-span-2 md:row-span-2' : undefined}>
                {/* La destacada llena el alto de las dos filas que ocupa (h-full + flex-1) */}
                <figure className={isFeatured ? 'flex h-full flex-col' : undefined}>
                  {/* Marco: passe-partout + sombra */}
                  <div
                    className={`bg-surface p-1.5 shadow-frame ring-1 ring-line md:p-2 ${isFeatured ? 'md:min-h-0 md:flex-1' : ''}`}
                  >
                    <img
                      // Carga diferida: se descarga cuando la foto se acerca a la pantalla
                      loading="lazy"
                      decoding="async"
                      src={imageUrl(photo.name, 480)}
                      srcSet={imageSrcSet(photo.name)}
                      sizes={isFeatured ? SIZES.featured : featured ? SIZES.small : SIZES.normal}
                      alt={photo.alt}
                      width={480}
                      height={640}
                      className={`aspect-3/4 w-full bg-muted object-cover ${isFeatured ? 'md:aspect-auto md:h-full' : ''}`}
                    />
                  </div>
                  <figcaption className="mt-2 font-display text-sm text-heading italic md:text-base">
                    {photo.title}
                  </figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
