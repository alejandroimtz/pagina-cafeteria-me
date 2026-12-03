import { SectionHeading } from '../components/ui/SectionHeading'
import { getBranch } from '../data/business'
import { galleryBranchId, galleryPhotos } from '../data/gallery'
import { imageSrcSet, imageUrl } from '../lib/images'

const branch = getBranch(galleryBranchId)

export function Gallery() {
  return (
    <section id="galeria" aria-labelledby="galeria-titulo" className="bg-cream-ivory/60 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading eyebrow="Sala III · Galería" title="Recorre el lugar" id="galeria-titulo">
          <p>
            Un vistazo a nuestra sucursal {branch.name}: sus salas, obras y mesas.{' '}
            <a
              href={branch.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-wine underline underline-offset-4 hover:text-burgundy"
            >
              Más fotos en Instagram
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
          </p>
        </SectionHeading>

        <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {galleryPhotos.map((photo) => (
            <li key={photo.name}>
              <figure>
                {/* Marco de cuadro: passe-partout + sombra */}
                <div className="bg-cream p-1.5 shadow-frame ring-1 ring-cream-dark md:p-2">
                  <img
                    // Carga diferida: se descarga cuando la foto se acerca a la pantalla
                    loading="lazy"
                    decoding="async"
                    src={imageUrl(photo.name, 480)}
                    srcSet={imageSrcSet(photo.name)}
                    // Ancho aproximado que ocupa cada foto según la pantalla:
                    sizes="(min-width: 1024px) 270px, (min-width: 768px) 33vw, 50vw"
                    alt={photo.alt}
                    width={480}
                    height={640}
                    className="aspect-3/4 w-full bg-cream-soft object-cover"
                  />
                </div>
                <figcaption className="mt-2 font-display text-sm text-burgundy italic md:text-base">
                  {photo.title}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
