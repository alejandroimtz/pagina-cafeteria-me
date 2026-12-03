import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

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
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${today}</lastmod>
  </url>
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
    plugins: [react(), tailwindcss(), seoFiles(siteUrl)],
  }
})
