// Páginas del sitio y su navegación. Única fuente de verdad para las rutas:
// la usan los encabezados (enlaces) y vite.config.ts (páginas a compilar y sitemap).
// Por eso no usa nada exclusivo de Vite: también se lee desde Node.

export interface NavLink {
  href: string
  label: string
}

/**
 * Cada página = un archivo HTML propio. `html` es la ruta del archivo desde la raíz del proyecto.
 * `ogImage`: su imagen para compartir (la misma que declara su HTML en og:image).
 */
export const PAGES = {
  cafe: { path: '/', html: 'index.html', ogImage: '/og-image.jpg' },
  foro: { path: '/foro/', html: 'foro/index.html', ogImage: '/og-foro.jpg' },
} as const

export type PageId = keyof typeof PAGES // 'cafe' | 'foro'

/**
 * Panel de administración. Va aparte de PAGES a propósito: no es una página pública, así que
 * no debe salir en el sitemap ni en el interruptor de casas.
 */
export const PANEL = { path: '/panel/', html: 'panel/index.html' } as const

/** Página de cada sucursal. Reforma es la casa principal: su página es la de la cafetería. */
export const BRANCH_PAGE: Record<string, PageId> = {
  reforma: 'cafe',
  foro: 'foro',
}

/** Secciones de cada página (anclas #) */
export const NAV_LINKS: Record<PageId, NavLink[]> = {
  cafe: [
    { href: '#menu', label: 'Menú' },
    { href: '#nosotros', label: 'Nosotros' },
    { href: '#galeria', label: 'Galería' },
    { href: '#ubicacion', label: 'Ubicación' },
    { href: '#contacto', label: 'Contacto' },
  ],
  foro: [
    { href: '#cartelera', label: 'Cartelera' },
    { href: '#menu', label: 'Menú' },
    { href: '#galeria', label: 'Galería' },
    { href: '#visitanos', label: 'Visítanos' },
  ],
}

/**
 * Las dos "casas" del sitio, EN ORDEN: cafetería a la izquierda, Foro a la derecha.
 * El interruptor las pinta en este orden, y la transición entre páginas usa el mismo
 * sentido (al Foro se llega deslizando desde la derecha; a la cafetería, desde la izquierda).
 */
export const SITES: readonly { id: PageId; label: string; shortLabel: string; href: string }[] = [
  // shortLabel: lo que cabe en celular, junto al botón de tema y la hamburguesa
  { id: 'cafe', label: 'Café galería', shortLabel: 'Café', href: PAGES.cafe.path },
  { id: 'foro', label: 'Foro&Café', shortLabel: 'Foro', href: PAGES.foro.path },
]
