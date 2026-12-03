// Configuración de imágenes compartida por la app (lib/images.ts, Hero)
// y por vite.config.ts (preload de la imagen principal).
// Por eso este archivo NO usa nada exclusivo de Vite como import.meta.glob:
// tiene que poder leerse también desde Node.

/** Anchos que genera `npm run images`. Si cambias esto, cambia WIDTHS en scripts/optimize-images.mjs. */
export const IMAGE_WIDTHS = [480, 720, 960] as const
export type ImageWidth = (typeof IMAGE_WIDTHS)[number] // 480 | 720 | 960

/** Imagen principal del Inicio: es el LCP (lo más grande que se pinta al cargar). */
export const HERO_IMAGE = {
  name: 'entrada',
  // Ancho REAL en pantalla (marco con max-w-sm/md y su relleno), de mayor a menor pantalla:
  // - escritorio: ~416 px · tablet: la columna mide ~36 % · celular: ~88 % hasta 360 px
  sizes: '(min-width: 1024px) 416px, (min-width: 768px) 36vw, min(88vw, 360px)',
} as const
