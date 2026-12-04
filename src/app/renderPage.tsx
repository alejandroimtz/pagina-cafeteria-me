// Arranque COMPARTIDO por todas las páginas del sitio (cafetería, Foro...).
// Cada página tiene su propio archivo main.tsx que solo llama a renderPage(<SuPágina />).
import '@fontsource-variable/fraunces'
import '@fontsource-variable/dm-sans'
import '../styles/index.css'
import { StrictMode, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

export function renderPage(page: ReactNode) {
  const root = document.getElementById('root')
  if (!root) throw new Error('Falta <div id="root"> en el HTML de esta página')

  // flushSync: React dibuja AHORA, no "en un ratito". Junto con blocking="render" en el
  // <script> del HTML, el primer cuadro que pinta el navegador ya trae la página completa.
  // Así la transición entre casas desliza la página de verdad, no un fondo vacío.
  flushSync(() => {
    createRoot(root).render(<StrictMode>{page}</StrictMode>)
  })
}
