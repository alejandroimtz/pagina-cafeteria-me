import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { buildSecurityHeaders, toHeadersFile } from './security-headers.ts'
import { HERO_IMAGE, IMAGE_WIDTHS } from './src/config/images.ts'
import { PAGES, PANEL } from './src/config/site.ts'
import { THEME_INIT_SCRIPT } from './src/config/theme.ts'

/**
 * Hash SHA-256 (en base64) de un script en línea: su "huella digital".
 * La CSP permite ese script solo si su texto produce EXACTAMENTE esta huella:
 * si alguien le cambia un solo carácter, el navegador lo bloquea.
 */
const sha256 = (code: string) => createHash('sha256').update(code, 'utf8').digest('base64')

// Las cabeceras se arman UNA vez, con el hash del script del tema, y se usan en preview y en _headers
const securityHeaders = buildSecurityHeaders({ scriptHashes: [sha256(THEME_INIT_SCRIPT)] })

/**
 * Plugin propio: inserta el script anti-parpadeo del tema al INICIO del <head>.
 * Al inicio porque un script normal espera a que carguen las hojas de estilo que
 * estén ANTES que él; poniéndolo primero, corre de inmediato y el tema ya está listo
 * cuando el CSS pinta la página. Corre también en dev (sin parpadeo mientras desarrollas).
 */
function themeInitScript(): Plugin {
  return {
    name: 'mientras-espero:theme-init',
    transformIndexHtml() {
      return [{ tag: 'script', children: THEME_INIT_SCRIPT, injectTo: 'head-prepend' }]
    },
  }
}

/**
 * Plugin propio (solo `npm run preview`): redirige /foro → /foro/ con un 301,
 * como hacen Netlify y Cloudflare Pages. Así la vista previa se comporta igual que producción.
 */
function trailingSlashRedirect(): Plugin {
  // string[] (y no '/' | '/foro/'): así includes() acepta cualquier ruta que llegue al servidor
  const pagePaths: string[] = [...Object.values(PAGES), PANEL].map((page) => page.path)
  return {
    name: 'mientras-espero:trailing-slash',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const [path, query = ''] = (req.url ?? '').split('?')
        if (pagePaths.includes(`${path}/`)) {
          res.statusCode = 301 // "movido permanentemente": también le indica a Google cuál es la URL buena
          res.setHeader('Location', `${path}/${query ? `?${query}` : ''}`)
          res.end()
          return
        }
        next()
      })
    },
  }
}

/**
 * Plugin propio: pone blocking="render" en el <script> de cada página al compilar.
 *
 * El navegador no pinta nada hasta que ese script se ejecuta (y renderPage dibuja con flushSync).
 * Así, en la transición entre casas, la página que entra ya trae su contenido.
 * Hace falta porque Vite REESCRIBE la etiqueta <script> al compilar y no conserva ese atributo.
 * No retrasa lo que ve el usuario: sin JavaScript, esta página es solo un fondo vacío.
 */
function renderBlockingEntry(): Plugin {
  return {
    name: 'mientras-espero:render-blocking-entry',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const tag = '<script type="module" crossorigin'
        if (!html.includes(tag)) {
          this.warn?.('render-blocking-entry: no encontré el <script> de la página; ¿cambió el HTML de Vite?')
          return html
        }
        return html.replace(tag, '<script type="module" blocking="render" crossorigin')
      },
    },
  }
}

/** Plugin propio: genera dist/_headers con las cabeceras de seguridad para el hosting. */
function securityHeadersFile(): Plugin {
  return {
    name: 'mientras-espero:security-headers',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: '_headers', source: toHeadersFile(securityHeaders) })
    },
  }
}

/**
 * Plugin propio: agrega al <head> un preload de la foto del Inicio.
 *
 * Sin esto, el navegador descubre la foto TARDE: primero baja el JS, React se ejecuta
 * y solo entonces aparece el <img>. Con el preload empieza a bajarla desde el HTML.
 *
 * Problema: los nombres finales llevan hash (entrada-720-B4Ej.webp) y solo se conocen
 * al terminar el build. Por eso usamos order: 'post' y buscamos los nombres en ctx.bundle.
 */
function preloadHeroImage(): Plugin {
  let base = '/'
  return {
    name: 'mientras-espero:preload-hero',
    apply: 'build',
    configResolved(config) {
      base = config.base // carpeta donde se publica el sitio ("/" por defecto)
    },
    transformIndexHtml: {
      order: 'post', // después de que Vite procesó todo y ya existe el bundle
      handler(_html, ctx) {
        if (!ctx.bundle) return
        // Solo la página de la cafetería tiene esa foto arriba; precargarla en el Foro
        // gastaría datos en una imagen que ahí no se muestra.
        if (ctx.path !== `/${PAGES.cafe.html}`) return

        // "assets/entrada-720-B4Ej_x9.webp" → ancho 720
        const pattern = new RegExp(`^assets/${HERO_IMAGE.name}-(\\d+)-[\\w-]+\\.webp$`)
        const candidates = Object.keys(ctx.bundle)
          .map((fileName) => ({ fileName, width: Number(fileName.match(pattern)?.[1]) }))
          .filter((c) => IMAGE_WIDTHS.some((w) => w === c.width))
          .sort((a, b) => a.width - b.width)

        if (candidates.length !== IMAGE_WIDTHS.length) {
          this.warn?.(`Preload: se esperaban ${IMAGE_WIDTHS.length} tamaños de "${HERO_IMAGE.name}"`)
          return
        }

        return [
          {
            tag: 'link',
            injectTo: 'head',
            attrs: {
              rel: 'preload',
              as: 'image',
              type: 'image/webp',
              // Mismos srcset y sizes que el <img>: así el navegador elige el MISMO
              // archivo y no lo descarga dos veces.
              imagesrcset: candidates.map((c) => `${base}${c.fileName} ${c.width}w`).join(', '),
              imagesizes: HERO_IMAGE.sizes,
              fetchpriority: 'high',
            },
          },
        ]
      },
    },
  }
}

/**
 * Plugin propio: al compilar genera robots.txt y sitemap.xml con la URL del sitio.
 * Se generan (y no se escriben a mano en public/) porque necesitan la URL completa,
 * que cambia según el entorno.
 */
function seoFiles(siteUrl: string): Plugin {
  return {
    name: 'mientras-espero:seo-files',
    apply: 'build', // solo en `npm run build`
    generateBundle() {
      if (siteUrl.includes('.example')) {
        this.warn(`VITE_SITE_URL todavía es "${siteUrl}". Cámbiala por el dominio real antes de publicar.`)
      }

      const today = new Date().toISOString().slice(0, 10) // "2026-12-03"

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      })

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.values(PAGES)
  .map((page) => `  <url>\n    <loc>${siteUrl}${page.path}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
  .join('\n')}
</urlset>
`,
      })
    },
  }
}

// https://vite.dev/config/
// defineConfig puede recibir una función: así sabemos el modo (development/production).
export default defineConfig(({ mode }) => {
  // loadEnv lee los .env del modo actual (por defecto solo las variables VITE_)
  const env = loadEnv(mode, process.cwd())
  const siteUrl = (env.VITE_SITE_URL ?? '').replace(/\/$/, '') // quita "/" final si lo hay

  if (!siteUrl) {
    throw new Error(`Falta VITE_SITE_URL para el modo "${mode}". Revisa .env.${mode}`)
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      themeInitScript(),
      seoFiles(siteUrl),
      preloadHeroImage(),
      renderBlockingEntry(),
      securityHeadersFile(),
      trailingSlashRedirect(),
    ],
    // 'mpa' (multi-page app): si una ruta no existe, el servidor responde 404 en vez de
    // devolver index.html ("respaldo de SPA"). Así /foro sirve foro/index.html y no la cafetería.
    appType: 'mpa',
    // Sitio de VARIAS páginas: cada HTML es una página con sus propias meta etiquetas.
    // Vite compila cada una y comparte entre ellas el código común (React, componentes, CSS).
    build: {
      rolldownOptions: {
        input: Object.fromEntries(
          Object.entries({ ...PAGES, panel: PANEL }).map(([id, page]) => [id, resolve(import.meta.dirname, page.html)]),
        ),
        // El código que comparten las páginas (React, componentes comunes) va en un archivo
        // aparte; el navegador lo descarga una vez y lo reutiliza al pasar de una página a otra.
        output: {
          chunkFileNames: 'assets/compartido-[hash].js',
          // El CSS es uno solo para todo el sitio (los dos temas viven en él)
          assetFileNames: (asset) =>
            asset.names.some((name) => name.endsWith('.css'))
              ? 'assets/estilos-[hash][extname]'
              : 'assets/[name]-[hash][extname]',
        },
      },
    },
    // /api → backend (uv run fastapi dev). En producción hará lo mismo el hosting (sprint 7).
    // `preview` hereda este proxy. 127.0.0.1 y no localhost: en Windows, localhost prueba antes IPv6.
    // changeOrigin: false conserva la cabecera Host del navegador: el backend la compara con Origin
    // para rechazar peticiones de otros sitios (CSRF).
    server: { proxy: { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: false } } },
    // `npm run preview` manda las MISMAS cabeceras que producción: así se prueban en local
    preview: { headers: securityHeaders },
  }
})
