// Punto de entrada de la página de la cafetería (index.html)
import { renderPage } from '../../app/renderPage'
import { ContentProvider } from '../../context/ContentProvider'
import { cafeGallery } from '../../data/gallery'
import { CafePage } from './CafePage'

renderPage(
  <ContentProvider fallbackGallery={cafeGallery}>
    <CafePage />
  </ContentProvider>,
)
