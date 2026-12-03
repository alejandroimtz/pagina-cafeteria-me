import { useState } from 'react'

/**
 * Mapa con "fachada": primero se muestra un recuadro ligero y el iframe de Google Maps
 * (más de 1 MB y con cookies de Google) solo se carga cuando la persona lo pide.
 */
export function MapEmbed({ src, title }: { src: string; title: string }) {
  const [isLoaded, setIsLoaded] = useState(false)

  if (isLoaded) {
    return (
      <iframe
        src={src}
        title={title} // obligatorio en iframes: el lector de pantalla anuncia de qué trata
        className="aspect-4/3 w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    )
  }

  return (
    <div className="relative flex aspect-4/3 w-full flex-col items-center justify-center gap-4 overflow-hidden bg-cream-soft p-6 text-center">
      {/* Fondo decorativo de "plano": líneas de calles con CSS, 0 KB de imagen */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-40 [background-image:linear-gradient(var(--color-cream-dark)_1px,transparent_1px),linear-gradient(90deg,var(--color-cream-dark)_1px,transparent_1px)] [background-size:32px_32px]"
      />

      {/* Pin del mapa */}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="relative size-12 text-wine" fill="currentColor">
        <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
      </svg>

      <button
        type="button"
        onClick={() => setIsLoaded(true)}
        className="relative inline-flex min-h-12 items-center rounded-full bg-burgundy px-6 font-medium text-cream transition-colors hover:bg-wine"
      >
        Ver mapa interactivo
        <span className="sr-only">: {title}</span>
      </button>
      <p className="relative max-w-xs text-xs">Al cargar el mapa, Google Maps puede usar cookies.</p>
    </div>
  )
}
