// Páginas del sitio y su navegación. Única fuente de verdad para las rutas:
// la usan los encabezados (enlaces) y vite.config.ts (páginas a compilar y sitemap).
// Por eso no usa nada exclusivo de Vite: también se lee desde Node.

export interface NavLink {
  href: string
  label: string
}

/** Cada página = un archivo HTML propio. `html` es la ruta del archivo desde la raíz del proyecto. */
export const PAGES = {
  cafe: { path: '/', html: 'index.html' },
  foro: { path: '/foro/', html: 'foro/index.html' },
} as const

export type PageId = keyof typeof PAGES // 'cafe' | 'foro'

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
    { href: '#galeria', label: 'Galería' },
    { href: '#visitanos', label: 'Visítanos' },
  ],
}

/** Enlace a la OTRA página, que se muestra en el encabezado de cada una */
export const CROSS_LINK: Record<PageId, NavLink> = {
  cafe: { href: PAGES.foro.path, label: 'Foro&Café' },
  foro: { href: PAGES.cafe.path, label: 'Café galería' },
}
