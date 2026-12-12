// Punto de entrada de la página del Foro (foro/index.html)
// Anton (títulos de cartel) se importa SOLO aquí: la página de la cafetería no la descarga.
import '@fontsource/anton'
import { renderPage } from '../../app/renderPage'
import { ContentProvider } from '../../context/ContentProvider'
import { foroGallery } from '../../data/gallery'
import { ForoPage } from './ForoPage'

renderPage(
  <ContentProvider fallbackGallery={foroGallery} withShowings>
    <ForoPage />
  </ContentProvider>,
)
