// Cabeceras HTTP de seguridad. Las manda el SERVIDOR, no el HTML.
// Se usan en dos lugares (vite.config.ts), para que lo que probamos sea lo que se publica:
//   1. `npm run preview` las envía: así se prueban en local.
//   2. `npm run build` genera dist/_headers, el formato que leen Netlify y Cloudflare Pages.
//      (Si en la fase 6 elegimos otro hosting, se traducen a su formato.)
//
// NO se aplican en `npm run dev`: el servidor de desarrollo inyecta scripts en línea
// (recarga en caliente) que esta CSP bloquearía, y eso está bien: dev no es producción.

/**
 * Content-Security-Policy: lista blanca de lo que la página puede cargar.
 * Si alguien lograra inyectar un <script> malicioso, el navegador se negaría a ejecutarlo.
 *
 * scriptHashes: huellas SHA-256 de los ÚNICOS scripts en línea permitidos
 * (el anti-parpadeo del tema). Cualquier otro script en línea sigue bloqueado.
 */
function buildCsp(scriptHashes: string[]): string {
  return [
    "default-src 'self'", // por defecto: solo archivos de nuestro propio dominio
    // Scripts: archivos propios + los scripts en línea cuyo hash coincida EXACTAMENTE
    ["script-src 'self'", ...scriptHashes.map((hash) => `'sha256-${hash}'`)].join(' '),
    "style-src 'self'", // el CSS de Tailwind es un archivo propio; no usamos style=""
    "img-src 'self' data:", // data: = la textura de papel del fondo (SVG en el CSS)
    "font-src 'self'", // Fraunces y DM Sans se sirven desde nuestro dominio (fontsource)
    "connect-src 'self'", // fetch solo a nuestro dominio: la API vive en /api
    'frame-src https://www.google.com', // único externo: el mapa de Google embebido
    "object-src 'none'", // nada de <object>/<embed> (Flash y similares)
    "base-uri 'self'", // impide que un <base> inyectado cambie a dónde apuntan los enlaces
    "form-action 'none'", // los formularios del panel se envían con fetch; ninguno navega a otra dirección
    "frame-ancestors 'none'", // nadie puede meter NUESTRA página en un iframe (clickjacking)
  ].join('; ')
}

export const buildSecurityHeaders = ({ scriptHashes }: { scriptHashes: string[] }): Record<string, string> => ({
  'Content-Security-Policy': buildCsp(scriptHashes),
  // HSTS: "usa siempre HTTPS con este dominio durante 1 año". Solo tiene efecto sobre HTTPS.
  // Sin "preload" a propósito: eso se pide hasta que el dominio sea definitivo (fase 6).
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  // Aísla nuestra pestaña de ventanas abiertas desde otros sitios
  'Cross-Origin-Opener-Policy': 'same-origin',
  // Equivalente antiguo de frame-ancestors, para navegadores viejos
  'X-Frame-Options': 'DENY',
  // No "adivinar" el tipo de archivo: un .txt nunca se ejecutará como script
  'X-Content-Type-Options': 'nosniff',
  // A otros sitios solo les decimos el dominio de origen, no la URL completa
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  // Apagamos funciones del navegador que el sitio no usa
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
})

/** Archivos con hash en el nombre (assets/entrada-720-DtOL.webp): nunca cambian, caché de 1 año. */
export const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable'

/** Formato _headers de Netlify / Cloudflare Pages. */
export function toHeadersFile(securityHeaders: Record<string, string>): string {
  const block = (path: string, headers: Record<string, string>) =>
    [path, ...Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`)].join('\n')

  return [
    '# Generado por vite.config.ts a partir de security-headers.ts. No editar a mano.',
    block('/*', securityHeaders),
    block('/assets/*', { 'Cache-Control': IMMUTABLE_CACHE }),
    '',
  ].join('\n\n')
}
